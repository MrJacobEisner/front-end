/* Home-only presentation; shared account and basket behaviour stays in the includes. */
$(function () {
    $.ajaxSetup({contentType: "application/json; charset=utf-8"});

    $("#topbar").load("topbar.html", function () {
        $("#top .offer").empty().append(
            $("<span>").text("Good socks. Great days. "),
            $("<a>").attr("href", "category.html").text("Find your new favourites →")
        );
        $("#username-modal").attr("aria-label", "Username");
        $("#password-modal").attr("aria-label", "Password");
        $("#register-modal .modal-title").attr("id", "Register");
        $("#register-username-modal").attr("aria-label", "Username");
        $("#register-first-modal").attr("aria-label", "First name");
        $("#register-last-modal").attr("aria-label", "Last name");
        $("#register-email-modal").attr("aria-label", "Email");
        $("#register-password-modal").attr("aria-label", "Password");
    });
    $("#navbar").load("navbar.html", function () {
        $(".navbar-brand").empty().append(
            $("<span>").addClass("home-brand-symbol").attr("aria-hidden", "true").text("w."),
            $("<span>").text("weave").append($("<strong>").text("socks"))
        ).attr("aria-label", "WeaveSocks home");
        $("#navigation").before(
            $("<button>").attr({
                type: "button", "class": "navbar-toggle home-menu-toggle",
                "data-toggle": "collapse", "data-target": "#navigation",
                "aria-controls": "navigation", "aria-expanded": "false",
                "aria-label": "Toggle navigation"
            }).append($("<i>").addClass("fa fa-bars").attr("aria-hidden", "true"))
        );
        $("#basket-overview > a").attr("aria-label", "View shopping cart");
    });
    $("#footer").load("footer.html");

    function showCatalogueError(message) {
        $("#home-catalogue-status").empty().text(message + " ").append(
            $("<button>").attr("type", "button").addClass("home-retry").text("Try again").on("click", loadProducts)
        );
    }

    function loadProducts() {
        $("#home-products").empty().attr("aria-busy", "true");
        $("#home-catalogue-status").text("Finding your next favourite pair…").show();
        $.getJSON("/catalogue", {size: 4}).done(function (data) {
            if (!$.isArray(data)) {
                showCatalogueError("We couldn’t read the catalogue. Please try again.");
                return;
            }
            if (!data.length) {
                $("#home-catalogue-status").text("No socks are available right now. Please check back soon.");
                return;
            }
            $.each(data, function (index, product) {
                var href = "detail.html?id=" + encodeURIComponent(product.id);
                var link = $("<a>").addClass("home-product-link").attr("href", href);
                var image = $("<div>").addClass("home-product-image");
                if (product.imageUrl && product.imageUrl[0]) {
                    image.append($("<img>").attr({
                        src: product.imageUrl[0], alt: product.name + " socks", loading: "lazy"
                    }));
                }
                image.append($("<span>").addClass("home-product-arrow").attr("aria-hidden", "true").text("↗"));
                var details = $("<div>").addClass("home-product-details").append(
                    $("<h3>").text(product.name),
                    $("<span>").addClass("home-product-price").text("$" + Number(product.price).toFixed(2))
                );
                link.append(image, details, $("<p>").addClass("home-product-category").text(
                    product.tag && product.tag.length ? product.tag.slice(0, 2).join(" / ") : "Discover this pair"
                ));
                $("#home-products").append($("<article>").addClass("home-product").append(link));
            });
            $("#home-catalogue-status").hide();
        }).fail(function () {
            showCatalogueError("Our featured socks couldn’t load. Please check your connection.");
        }).always(function () {
            $("#home-products").attr("aria-busy", "false");
        });
    }
    loadProducts();
});
