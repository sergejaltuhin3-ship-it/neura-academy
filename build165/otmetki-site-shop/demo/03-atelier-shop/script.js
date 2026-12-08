// ОБРАЗЕЦ: демонстрационная корзина без реального оформления заказа.
let cart=[];
function addToCart(name){cart.push(name);document.getElementById('count').textContent=cart.length;alert(name+' добавлен(а) в демо-корзину.');}
function showCart(){alert(cart.length ? 'Демо-корзина:\n'+cart.join('\n') : 'Корзина пока пуста.');}
