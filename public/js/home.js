$(function () {
    'use strict';

    $('#topbar').load('topbar.html');
    $('#storefront-account').prop('hidden', !$.cookie('logged_in'));

    $.getJSON('/cart').done(function (items) {
        if (!Array.isArray(items)) {
            return;
        }

        var quantity = items.reduce(function (total, item) {
            return total + (item && item.itemId && item.itemId !== 'null' ? Number(item.quantity) || 0 : 0);
        }, 0);

        $('#storefront-bag-count').text('(' + quantity + ')').prop('hidden', false);
    });

    var status = $('#storefront-status');
    var grid = $('#storefront-products');
    var dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

    $.getJSON('/catalogue', { size: 4 }).done(function (products) {
        if (!Array.isArray(products) || products.length === 0) {
            status.text('No featured socks are available right now.');
            return;
        }

        products.forEach(function (product) {
            var detail = $('<a>', {
                class: 'storefront-product',
                href: 'detail.html?id=' + encodeURIComponent(product.id)
            });
            var image = $('<div>', { class: 'storefront-product-image' });
            if (product.imageUrl && product.imageUrl[0]) {
                image.append($('<img>', { src: product.imageUrl[0], alt: '', loading: 'lazy' }));
            }

            var caption = $('<div>', { class: 'storefront-product-caption' });
            caption.append($('<h3>').text(product.name));
            caption.append($('<span>').text(dollars.format(product.price)));
            detail.append(image, caption);
            grid.append($('<li>').append(detail));
        });
        status.prop('hidden', true);
    }).fail(function () {
        status.text('Featured socks couldn’t load. You can still browse the collection above.');
    });
});
