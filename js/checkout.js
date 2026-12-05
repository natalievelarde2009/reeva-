// REEVA | checkout.js — página Checkout: lista de la bolsa, total y pedido de demostración.
// El pedido se guarda en localStorage ("reeva-orders"). Sin servidor y sin claves.
// Requiere products.js, cart.js y validacion.js cargados antes.

(() => {
  const list = document.getElementById('cartList');
  const empty = document.getElementById('cartEmpty');
  const totalRow = document.getElementById('cartTotalRow');
  const form = document.getElementById('checkoutForm');
  const grid = document.getElementById('cartGrid');
  const done = document.getElementById('orderDone');
  let ordered = false;

  // Dibuja las piezas de la bolsa
  function render() {
    if (ordered) return;
    const ids = getBag();
    list.innerHTML = ids.map(id => {
      const p = findProduct(id);
      return `<li class="citem">
        <img src="${productImg(p)}" alt="${escHtml(p.name)}">
        <div><b>${escHtml(p.name)}</b><small>${CATS[p.cat]} · Size ${p.size}</small></div>
        <div class="citem__side"><span class="citem__price">$${p.price}</span>
        <button class="citem__rm" type="button" data-rm="${p.id}" aria-label="Remove ${escHtml(p.name)}">Remove</button></div>
      </li>`;
    }).join('');
    document.getElementById('cartTotal').textContent = '$' + ids.reduce((s, id) => s + findProduct(id).price, 0);
    empty.hidden = ids.length > 0;
    totalRow.hidden = !ids.length;
    form.hidden = !ids.length;
  }

  list.addEventListener('click', e => {
    const b = e.target.closest('[data-rm]');
    if (b) removeFromBag(b.dataset.rm);
  });
  document.addEventListener('reeva:bag', render);

  // Guarda el pedido (nunca rompe si localStorage está bloqueado)
  function saveOrder(order) {
    try {
      const all = JSON.parse(localStorage.getItem('reeva-orders')) || [];
      all.push(order);
      localStorage.setItem('reeva-orders', JSON.stringify(all));
    } catch (e) { /* modo privado: el pedido igual se confirma en pantalla */ }
  }

  form.addEventListener('submit', e => {
    e.preventDefault();                       // validacion.js ya frenó el envío si había errores
    const ids = getBag();
    if (!ids.length) return;
    const f = new FormData(form);
    const order = {
      id: 'REEVA-' + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      items: ids.map(id => ({ id, name: findProduct(id).name, price: findProduct(id).price })),
      customer: {
        name: f.get('name').trim(), email: f.get('email').trim(), phone: f.get('phone').trim(),
        city: f.get('city').trim(), address: f.get('address').trim(), notes: (f.get('notes') || '').trim()
      }
    };
    order.total = order.items.reduce((s, i) => s + i.price, 0);
    saveOrder(order);
    ordered = true;
    clearBag();
    // Confirmación (textContent: nada del formulario se inserta como HTML)
    document.getElementById('orderName').textContent = order.customer.name.split(' ')[0];
    document.getElementById('orderId').textContent = 'Order ' + order.id + ' · $' + order.total;
    const ul = document.getElementById('orderItems');
    ul.innerHTML = '';
    order.items.forEach(i => { const li = document.createElement('li'); li.textContent = i.name + ' — $' + i.price; ul.appendChild(li); });
    grid.hidden = true;
    done.hidden = false;
    scrollTo(0, 0);
  });

  render();
})();
