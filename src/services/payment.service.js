const { getDb } = require('../database/db');
const orderModel = require('../models/order.model');
const paymentModel = require('../models/payment.model');
const { errors } = require('../utils/errors');

function paymentUrl(authority) {
  return `/sandbox-gateway.html?authority=${encodeURIComponent(authority)}`;
}

function requestPayment(userId, orderId) {
  const order = orderModel.getById(orderId, { userId });
  if (!order) throw errors.notFound('سفارش یافت نشد.');
  if (order.payment_status === 'paid') {
    throw errors.conflict('این سفارش قبلاً پرداخت شده است.', 'ALREADY_PAID');
  }
  if (order.status !== 'pending_payment') {
    throw errors.conflict('این سفارش در وضعیت قابل پرداخت نیست.', 'NOT_PAYABLE');
  }

  const pending = paymentModel.findPendingByOrder(order.id);
  if (pending) {
    return {
      payment: pending,
      amount: pending.amount,
      paymentUrl: paymentUrl(pending.authority),
      reused: true,
    };
  }

  const db = getDb();
  const run = db.transaction(() => {
    orderModel.reserveStockTx(db, order.id);
    return paymentModel.create(order.id, order.final_amount);
  });
  const payment = run();
  return { payment, amount: payment.amount, paymentUrl: paymentUrl(payment.authority), reused: false };
}

function sandboxInfo(authority) {
  const payment = paymentModel.findByAuthority(authority);
  if (!payment) throw errors.notFound('تراکنش پرداخت یافت نشد.');
  return {
    authority: payment.authority,
    amount: payment.amount,
    status: payment.status,
    orderNumber: payment.order_number,
    createdAt: payment.created_at,
    gateway: 'PEN STORE Sandbox Gateway',
    isSandbox: true,
  };
}

/**
 * Callback درگاه آزمایشی را پردازش می‌کند.
 * همه تغییرات موجودی و وضعیت داخل یک تراکنش دیتابیس انجام می‌شوند.
 */
function processCallback(authority, result) {
  const db = getDb();
  const payment = paymentModel.findByAuthority(authority);
  if (!payment) throw errors.notFound('تراکنش پرداخت یافت نشد.');

  if (payment.status === 'paid') {
    return {
      outcome: 'already-paid',
      orderNumber: payment.order_number,
      payment,
      order: orderModel.getById(payment.order_id, { isAdmin: true }),
    };
  }
  if (payment.status !== 'pending') {
    return {
      outcome: payment.status,
      orderNumber: payment.order_number,
      payment,
      order: orderModel.getById(payment.order_id, { isAdmin: true }),
    };
  }

  if (result !== 'success') {
    const finalStatus = result === 'cancel' || result === 'cancelled' ? 'cancelled' : 'failed';
    const run = db.transaction(() => {
      const updated = paymentModel.markStatus(payment.id, finalStatus);
      if (updated.changes === 0) return { already: true };
      const order = orderModel.getById(payment.order_id, { isAdmin: true });
      if (!order) throw errors.notFound('سفارش مربوط به تراکنش یافت نشد.');
      orderModel.releaseReservationTx(db, order.id);
      if (finalStatus === 'cancelled') {
        db.prepare(
          "UPDATE orders SET status = 'cancelled', payment_status = 'cancelled' WHERE id = ?"
        ).run(order.id);
        orderModel.addHistory(db, order.id, 'payment_cancelled', 'پرداخت توسط کاربر لغو شد و موجودی رزرو آزاد شد.');
      } else {
        db.prepare(
          "UPDATE orders SET payment_status = 'failed' WHERE id = ?"
        ).run(order.id);
        orderModel.addHistory(db, order.id, 'payment_failed', 'پرداخت ناموفق بود؛ می‌توانید دوباره تلاش کنید.');
      }
      return { already: false };
    });
    const txResult = run();
    const order = orderModel.getById(payment.order_id, { isAdmin: true });
    return {
      outcome: txResult.already ? 'already-processed' : finalStatus,
      orderNumber: payment.order_number,
      payment: paymentModel.findById(payment.id),
      order,
    };
  }

  // پرداخت موفق: سمت سرور تأیید می‌کنم (در درگاه واقعی، استعلام به API درگاه اینجا می‌رود)
  const referenceId = paymentModel.newReferenceId();
  let outcome;
  try {
    const run = db.transaction(() => {
      const updated = paymentModel.markStatus(payment.id, 'paid', referenceId);
      if (updated.changes === 0) {
        return { already: true };
      }
      orderModel.markPaidTx(db, payment.order_id, referenceId);
      return { already: false };
    });
    const txResult = run();
    outcome = txResult.already ? 'already-processed' : 'success';
  } catch (error) {
    // اگر نهایی‌سازی شکست خورد، پرداخت را ناموفق می‌کنم و رزرو را آزاد می‌کنم.
    const recover = db.transaction(() => {
      paymentModel.markStatus(payment.id, 'failed');
      orderModel.releaseReservationTx(db, payment.order_id);
      db.prepare("UPDATE orders SET payment_status = 'failed' WHERE id = ?").run(payment.order_id);
      orderModel.addHistory(db, payment.order_id, 'payment_failed', 'تأیید پرداخت به دلیل ناسازگاری موجودی انجام نشد.');
    });
    try {
      recover();
    } catch {
      /* ignore recovery errors */
    }
    return {
      outcome: 'failed',
      error: error.message,
      orderNumber: payment.order_number,
      payment: paymentModel.findById(payment.id),
      order: orderModel.getById(payment.order_id, { isAdmin: true }),
    };
  }

  return {
    outcome,
    orderNumber: payment.order_number,
    referenceId,
    payment: paymentModel.findById(payment.id),
    order: orderModel.getById(payment.order_id, { isAdmin: true }),
  };
}

function getStatus(paymentId, userId, isAdmin) {
  const payment = paymentModel.findById(paymentId);
  if (!payment) throw errors.notFound('پرداخت یافت نشد.');
  if (!isAdmin && payment.user_id !== userId) throw errors.forbidden();
  return payment;
}

module.exports = { requestPayment, sandboxInfo, processCallback, getStatus, paymentUrl };
