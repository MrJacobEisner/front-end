/* Home page behaviour (index.html). Depends on jQuery, jquery.cookie and client.js. */
(function ($) {
    'use strict';

    var FEATURED_COUNT = 8;

    function money(value) {
        var n = Number(value);
        return '$' + (n % 1 === 0 ? n.toFixed(0) : n.toFixed(2));
    }

    function detailUrl(id) {
        return 'detail.html?id=' + encodeURIComponent(id);
    }

    // Build a product card with DOM APIs so catalogue data is never injected as raw HTML.
    function productCard(item) {
        var url = detailUrl(item.id);
        var images = item.imageUrl || [];
        var $li = $('<li class="p-card"/>');

        var $media = $('<a class="p-media"/>').attr('href', url).attr('tabindex', '-1').attr('aria-hidden', 'true');
        $('<img class="p-img p-img-front" loading="lazy"/>').attr('src', images[0]).attr('alt', '').appendTo($media);
        if (images[1] && images[1] !== images[0]) {
            $media.addClass('has-alt');
            $('<img class="p-img p-img-back" loading="lazy"/>').attr('src', images[1]).attr('alt', '').appendTo($media);
        }
        if (item.count !== undefined && item.count < 10) {
            $('<span class="p-badge"/>').text(item.count === 1 ? 'Last pair' : 'Only ' + item.count + ' left').appendTo($media);
        }

        var $body = $('<div class="p-body"/>');
        var $tags = $('<p class="p-tags"/>').text((item.tag || []).slice(0, 2).join(' · '));
        var $name = $('<h3 class="p-name"/>').append($('<a/>').attr('href', url).text(item.name));
        var $foot = $('<div class="p-foot"/>');
        $('<span class="p-price"/>').text(money(item.price)).appendTo($foot);
        $('<button type="button" class="p-add"/>')
            .attr('data-id', item.id)
            .attr('aria-label', 'Add ' + item.name + ' to cart')
            .html('<i class="fa fa-shopping-cart" aria-hidden="true"></i><span>Add</span>')
            .appendTo($foot);

        $body.append($tags, $name, $foot);
        return $li.append($media, $body);
    }

    function renderHeroArt(items) {
        // Use the real catalogue photos in the hero mosaic, preferring items with distinct images.
        var picks = items.filter(function (i) { return i.imageUrl && i.imageUrl[0]; });
        var preferred = ['Figueroa', 'Cat socks', 'YouTube.sock'];
        picks.sort(function (a, b) {
            var ia = preferred.indexOf(a.name), ib = preferred.indexOf(b.name);
            return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        });
        $('#hero-art .art-card').each(function (idx) {
            var item = picks[idx];
            if (!item) { return; }
            $(this).attr('href', detailUrl(item.id));
            $(this).find('img').attr('src', item.imageUrl[0]).attr('alt', item.name + ' socks');
        });
        var prices = items.map(function (i) { return Number(i.price); }).filter(function (p) { return !isNaN(p); });
        if (prices.length) {
            $('#price-from').text(money(Math.min.apply(null, prices)));
        }
    }

    function loadCatalogue() {
        $.getJSON('/catalogue', {size: 12}, function (data) {
            var $grid = $('#hot-grid').empty().attr('aria-busy', 'false');
            if (!data || !data.length) {
                $('#hot-error').prop('hidden', false);
                return;
            }
            $.each(data.slice(0, FEATURED_COUNT), function (_, item) {
                $grid.append(productCard(item));
            });
            renderHeroArt(data);
        }).fail(function () {
            $('#hot-grid').empty().attr('aria-busy', 'false');
            $('#hot-error').prop('hidden', false);
        });

        $.getJSON('/catalogue/size', function (data) {
            if (data && data.size) {
                $('#stock-count').text(data.size + ' styles');
            }
        });

        $.getJSON('/tags', function (data) {
            if (!data || !data.tags || !data.tags.length) { return; }
            var $list = $('#tag-chips').empty();
            $.each(data.tags.slice().sort(), function (_, tag) {
                $('<li/>').append(
                    $('<a class="chip"/>').attr('href', 'category.html?tags=' + encodeURIComponent(tag)).text(tag)
                ).appendTo($list);
            });
        });
    }

    // Same counting rule as navbar.html, but without the page reload that client.js#addToCart does.
    function refreshCartCount(bump) {
        $.getJSON('/cart', function (data) {
            var total = 0;
            $.each(data || [], function (_, el) {
                if (el && el.itemId != null && el.itemId !== 'null') {
                    total += el.quantity || 0;
                }
            });
            var $count = $('#numItemsInCart').text(total + ' item(s) in cart');
            var btn = $count.closest('.btn')[0];
            if (bump && btn) {
                btn.classList.remove('bump');
                void btn.offsetWidth; // force reflow so the animation restarts
                btn.classList.add('bump');
            }
        });
    }

    var toastTimer;
    function toast(message, isError) {
        var $t = $('#cart-toast').text(message).toggleClass('is-error', !!isError).addClass('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { $t.removeClass('is-visible'); }, 2600);
    }

    function bindAddToCart() {
        $('#hot-grid').on('click', '.p-add', function () {
            var $btn = $(this);
            var id = $btn.attr('data-id');
            var name = $btn.closest('.p-card').find('.p-name').text();
            if ($btn.prop('disabled')) { return; }
            $btn.prop('disabled', true).addClass('is-loading');
            $.ajax({
                url: 'cart',
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
                data: JSON.stringify({id: id})
            }).done(function () {
                $btn.addClass('is-added').find('span').text('Added');
                toast(name + ' added to your cart');
                refreshCartCount(true);
                setTimeout(function () {
                    $btn.removeClass('is-added').find('span').text('Add');
                }, 1800);
            }).fail(function () {
                toast('Sorry, we could not add ' + name + ' to your cart.', true);
            }).always(function () {
                $btn.prop('disabled', false).removeClass('is-loading');
            });
        });
    }

    // Shared partials are loaded asynchronously; tweak them for the home layout once they arrive.
    function enhanceNavbar() {
        $('#navbar').find('.navbar').addClass('home-nav');
    }

    $(function () {
        $.ajaxSetup({contentType: 'application/json; charset=utf-8'});

        $('#topbar').load('topbar.html');
        $('#navbar').load('navbar.html', enhanceNavbar);
        $('#footer').load('footer.html');

        loadCatalogue();
        bindAddToCart();

        // Smooth scroll for in-page links (respecting reduced motion via CSS scroll-behavior).
        $(document).on('click', 'a[href="#hot"]', function (e) {
            var target = document.getElementById('hot');
            if (target && target.scrollIntoView) {
                e.preventDefault();
                target.scrollIntoView({behavior: 'smooth', block: 'start'});
            }
        });
    });
}(jQuery));
