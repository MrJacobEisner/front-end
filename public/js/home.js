/*
 * Home page behaviour: hero collage, category chips and the featured product grid,
 * all populated from the live catalogue API. Depends on jQuery, jquery.cookie and
 * client.js (for the shared login/register/logout functions used by the topbar).
 */
var WeaveHome = (function ($) {
    'use strict';

    var FEATURED_COUNT = 8;
    var HERO_PREFERRED = ['Crossed', 'Cat socks', 'Holy'];
    var COLOUR_TAGS = {
        blue: '#3b82f6', brown: '#92400e', green: '#16a34a', red: '#ef4444',
        black: '#111827', skin: '#f4c7a1'
    };
    var toastTimer = null;

    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function detailUrl(id) {
        return 'detail.html?id=' + encodeURIComponent(id);
    }

    function categoryUrl(tag) {
        return 'category.html?tags=' + encodeURIComponent(tag);
    }

    function formatPrice(price) {
        var n = Number(price);
        return isNaN(n) ? '' : '$' + n.toFixed(2);
    }

    function capitalise(s) {
        s = String(s || '');
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    function isLoggedIn() {
        var c = $.cookie('logged_in');
        return c != null && c !== '';
    }

    /* ---------- toast ---------- */

    function toast(html, variant) {
        var $t = $('#hp-toast');
        $t.removeClass('hp-toast--error hp-toast--success')
            .addClass(variant === 'error' ? 'hp-toast--error' : 'hp-toast--success')
            .html(html)
            .prop('hidden', false);
        // force reflow so the transition runs when re-shown
        void $t[0].offsetWidth;
        $t.addClass('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            $t.removeClass('is-visible');
            setTimeout(function () { $t.prop('hidden', true); }, 250);
        }, 3500);
    }

    /* ---------- cart ---------- */

    function setCartCount(count) {
        $('#numItemsInCart').text(count + ' item(s) in cart');
        $('#basket-overview').addClass('hp-bump');
        setTimeout(function () { $('#basket-overview').removeClass('hp-bump'); }, 600);
    }

    function refreshCartCount() {
        $.ajax({url: 'cart', type: 'GET', dataType: 'json', cache: false})
            .done(function (items) {
                var count = 0;
                $.each(items || [], function (i, item) {
                    if (item != null && item.itemId != null && item.itemId !== 'null') {
                        count += Number(item.quantity) || 0;
                    }
                });
                setCartCount(count);
            });
    }

    function addToCart(id, name, $btn) {
        $btn.prop('disabled', true).addClass('is-loading');
        $.ajax({
            url: 'cart',
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({id: id})
        }).done(function () {
            $btn.removeClass('is-loading').addClass('is-added')
                .html('<i class="fa fa-check" aria-hidden="true"></i> Added');
            toast('<i class="fa fa-check-circle" aria-hidden="true"></i> <strong>' + esc(name) +
                '</strong> added to your cart. <a href="basket.html">View cart</a>');
            refreshCartCount();
            setTimeout(function () {
                $btn.prop('disabled', false).removeClass('is-added')
                    .html('<i class="fa fa-shopping-cart" aria-hidden="true"></i> Add to cart');
            }, 1800);
        }).fail(function (xhr, status, err) {
            console.error('Could not add item: ' + id + ', due to: ' + status + ' | ' + err);
            $btn.prop('disabled', false).removeClass('is-loading');
            toast('<i class="fa fa-exclamation-circle" aria-hidden="true"></i> Sorry, we couldn\'t add that item. Please try again.', 'error');
        });
    }

    /* ---------- rendering ---------- */

    function renderCard(p) {
        var imgs = p.imageUrl || [];
        var primary = imgs[0] || '';
        var secondary = imgs[1] && imgs[1] !== primary ? imgs[1] : '';
        var tags = (p.tag || []).slice(0, 2);
        var badge = '';
        if (typeof p.count === 'number' && p.count > 0 && p.count < 10) {
            badge = '<span class="hp-badge hp-badge--warn">Only ' + p.count + ' left</span>';
        } else if (typeof p.count === 'number' && p.count <= 0) {
            badge = '<span class="hp-badge">Sold out</span>';
        }
        var soldOut = typeof p.count === 'number' && p.count <= 0;

        return '' +
            '<article class="hp-card">' +
            '  <a class="hp-card__media' + (secondary ? ' hp-card__media--swap' : '') + '" href="' + detailUrl(p.id) + '" aria-label="' + esc(p.name) + '">' +
            '    <img class="hp-card__img" src="' + esc(primary) + '" alt="' + esc(p.name) + '" loading="lazy">' +
            (secondary ? '<img class="hp-card__img hp-card__img--alt" src="' + esc(secondary) + '" alt="" loading="lazy">' : '') +
            badge +
            '  </a>' +
            '  <div class="hp-card__body">' +
            '    <div class="hp-card__tags">' + $.map(tags, function (t) {
                return '<a href="' + categoryUrl(t) + '">' + esc(t) + '</a>';
            }).join('') + '</div>' +
            '    <h3 class="hp-card__title"><a href="' + detailUrl(p.id) + '">' + esc(p.name) + '</a></h3>' +
            '    <p class="hp-card__desc">' + esc(p.description) + '</p>' +
            '    <div class="hp-card__foot">' +
            '      <span class="hp-card__price">' + formatPrice(p.price) + '</span>' +
            '      <button type="button" class="hp-btn hp-btn--primary hp-btn--sm hp-add" data-id="' + esc(p.id) + '" data-name="' + esc(p.name) + '"' + (soldOut ? ' disabled' : '') + '>' +
            '        <i class="fa fa-shopping-cart" aria-hidden="true"></i> Add to cart' +
            '      </button>' +
            '    </div>' +
            '  </div>' +
            '</article>';
    }

    function renderProducts(products) {
        var $grid = $('#hp-products');
        if (!products || !products.length) {
            $grid.html('<p class="hp-empty">No socks to show right now. Please check back soon.</p>');
            return;
        }
        $grid.html($.map(products, renderCard).join(''));
    }

    function renderHero(products) {
        var picks = [];
        $.each(HERO_PREFERRED, function (i, name) {
            $.each(products, function (j, p) {
                if (p.name === name && picks.indexOf(p) < 0) { picks.push(p); }
            });
        });
        $.each(products, function (i, p) {
            if (picks.length < 3 && picks.indexOf(p) < 0) { picks.push(p); }
        });

        var $tiles = $('#hp-collage .hp-collage__tile');
        $tiles.each(function (i) {
            var p = picks[i];
            if (!p || !p.imageUrl || !p.imageUrl[0]) { return; }
            $(this).removeClass('hp-skeleton')
                .css('background-image', 'url("' + p.imageUrl[0].replace(/"/g, '%22') + '")');
        });

        var star = picks[0];
        if (star) {
            $('#hp-spotlight')
                .attr('href', detailUrl(star.id))
                .html('<span class="hp-hero__spotlight-label">Staff pick</span>' +
                    '<span class="hp-hero__spotlight-name">' + esc(star.name) + '</span>' +
                    '<span class="hp-hero__spotlight-price">' + formatPrice(star.price) + '</span>')
                .prop('hidden', false);
        }
    }

    function renderTags(tags) {
        var $list = $('#hp-tags');
        var html = '<li><a class="hp-chip hp-chip--all" href="category.html"><i class="fa fa-th-large" aria-hidden="true"></i> All socks</a></li>';
        $.each((tags || []).slice().sort(), function (i, tag) {
            var swatch = COLOUR_TAGS[tag]
                ? '<span class="hp-chip__swatch" style="background:' + COLOUR_TAGS[tag] + '"></span>'
                : '<span class="hp-chip__hash" aria-hidden="true">#</span>';
            html += '<li><a class="hp-chip" href="' + categoryUrl(tag) + '">' + swatch + esc(capitalise(tag)) + '</a></li>';
        });
        $list.html(html);
        $('#hp-stat-tags').text((tags || []).length);
    }

    function renderAccountCta() {
        if (!isLoggedIn()) { return; }
        $('#hp-cta-text').text('Welcome back! Track your orders, update your details or pick up where you left off.');
        $('#hp-cta-actions').html(
            '<a class="hp-btn hp-btn--light hp-btn--lg" href="customer-orders.html">Your orders</a>' +
            '<a class="hp-btn hp-btn--ghost-light hp-btn--lg" href="basket.html">Go to cart</a>');
    }

    /* ---------- init ---------- */

    function init() {
        renderAccountCta();

        $.getJSON('/catalogue', {size: FEATURED_COUNT}, function (data) {
            var products = $.isArray(data) ? data : [];
            renderProducts(products);
            renderHero(products);
        }).fail(function () {
            $('#hp-products').html('<p class="hp-empty">We couldn\'t load the catalogue right now. ' +
                '<a href="category.html">Try the full catalogue</a>.</p>');
            $('#hp-collage .hp-collage__tile').removeClass('hp-skeleton');
        });

        $.getJSON('/catalogue/size', function (data) {
            if (data && typeof data.size === 'number') { $('#hp-stat-styles').text(data.size); }
        });

        $.getJSON('/tags', function (data) {
            renderTags(data && data.tags);
        });

        $('#hp-products').on('click', '.hp-add', function (e) {
            e.preventDefault();
            var $btn = $(this);
            addToCart($btn.attr('data-id'), $btn.attr('data-name'), $btn);
        });
    }

    return {
        init: init,
        refreshCartCount: refreshCartCount
    };
}(jQuery));
