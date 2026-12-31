import assert from 'node:assert/strict'

// One isolated shop per submission. Simulate at most one busy response.
function shop(order, busyOnce) {
  const payments = new Set()
  const reserved = new Set()
  const receipts = []
  let attempts = 0

  function write(id) {
    attempts++
    if (busyOnce && attempts === 1) return 'busy'
    payments.add(id)
    return 'saved'
  }

  function store(id) {
    return write(id)
  }

  function processPayment({ id, cents }) {
    if (!Number.isSafeInteger(cents) || cents <= 0) return false
    const status = store(id)
    if (status === 'busy') return store(id) === 'saved'
    return status === 'saved'
  }

  const rejected = []
  function handle(order) {
    if (processPayment(order)) publish('payments.confirmed', { id: order.id })
    else rejected.push(order.id)
  }

  const subscribers = {
    'orders.created': [handle, order => reserved.add(order.id)],
    'payments.confirmed': [payment => receipts.push(payment.id)]
  }

  function publish(topic, event) {
    for (const receive of subscribers[topic]) {
      queueMicrotask(() => receive(event))
    }
  }

  function submit(order) {
    publish('orders.created', order)
  }

  submit(order)
  return () => ({ payments, reserved, receipts, rejected, attempts })
}

// Only the test observer waits for both subscribers to finish.
function observe({ payments, reserved, receipts, rejected, attempts }, expectedWrites) {
  assert.deepEqual([...reserved], ['sample'])
  assert.equal(attempts, expectedWrites)
  if (expectedWrites === 0) {
    assert.deepEqual(rejected, ['sample'])
    assert.equal(payments.size, 0)
    assert.deepEqual(receipts, [])
  } else {
    assert.deepEqual(rejected, [])
    assert.deepEqual([...payments], ['sample'])
    assert.deepEqual(receipts, ['sample'])
  }
}

for (const [scenario, cents, busyOnce, expectedWrites] of [
  ['checkout', 100, false, 1],
  ['retry', 100, true, 2],
  ['failure', 0, false, 0],
]) {
  const inspect = shop({ id: 'sample', cents }, busyOnce)
  await new Promise(resolve => setImmediate(resolve))
  observe(inspect(), expectedWrites)
  console.log(scenario, 'passed. Writes:', expectedWrites)
}
