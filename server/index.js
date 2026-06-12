'use strict';

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const { validateCoupon, validateOrder, calculateTotal } = require('./rules');

const app = express();
app.use(cors());
app.use(express.json());

// Catalogo carregado em memoria no boot (sem banco de dados).
const productsPath = path.join(__dirname, 'seed', 'products.json');
const products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));

// Pedidos vivem apenas em memoria e somem ao reiniciar (aceitavel pelo spec).
const orders = [];
let orderSeq = 0;

// 3.1 Lista de produtos
app.get('/api/products', (_req, res) => {
  res.status(200).json(products);
});

// 3.2 Produto por id
app.get('/api/products/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'NOT_FOUND' });
  res.status(200).json(product);
});

// 3.3 Validacao de cupom
app.post('/api/coupons/validate', (req, res) => {
  const { code } = req.body || {};
  res.status(200).json(validateCoupon(code));
});

// 3.4 Criacao de pedido (pagamento simulado, sempre aprova quando valido)
app.post('/api/orders', (req, res) => {
  const validation = validateOrder(req.body, products);
  if (validation) {
    return res.status(validation.status).json(validation.body);
  }

  const total = calculateTotal(req.body.items, products, req.body.coupon);
  orderSeq += 1;
  const orderId = `ORD-${String(orderSeq).padStart(4, '0')}`;
  const order = {
    orderId,
    status: 'confirmed',
    total,
    items: req.body.items,
    customer: req.body.customer,
    coupon: req.body.coupon || null,
  };
  orders.push(order);

  res.status(201).json({ orderId, status: 'confirmed', total });
});

const PORT = process.env.PORT || 3001;
// Em ambiente de teste o arquivo pode ser importado sem subir o listener.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[vs-sneakers] API rodando em http://localhost:${PORT}`);
  });
}

module.exports = app;
