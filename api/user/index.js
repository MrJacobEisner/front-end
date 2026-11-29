(function() {
    'use strict';

    var async = require("async"), express = require("express"), request = require("request"), endpoints = require("../endpoints"), helpers = require("../../helpers"), app = express(), cookie_name = "logged_in";

    function requireLogin(req, res) {
        if (!req.cookies.logged_in || !req.session.customerId) {
            helpers.respondStatus(res, 401);
            return false;
        }
        return true;
    }

    function setLoginCookie(res, sessionId) {
        res.cookie(cookie_name, sessionId, {
            maxAge: 3600000,
            httpOnly: true,
            sameSite: 'lax'
        });
    }

    // Current customer only (id in path is ignored; session is authoritative).
    app.get("/customers/:id", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        helpers.simpleHttpRequest(endpoints.customersUrl + "/" + req.session.customerId, res, next);
    });

    // Card by id — only if it belongs to the logged-in customer.
    app.get("/cards/:id", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        var custId = req.session.customerId;
        var cardId = req.params.id;
        request(endpoints.customersUrl + '/' + custId + '/cards', function(error, response, body) {
            if (error) {
                return next(error);
            }
            var data;
            try {
                data = JSON.parse(body);
            } catch (e) {
                return helpers.respondStatus(res, 502);
            }
            var cards = (data && data._embedded && data._embedded.card) ? data._embedded.card : [];
            var owned = cards.some(function(card) {
                return card && (card.id === cardId ||
                    (card._links && card._links.self && String(card._links.self.href).indexOf(cardId) !== -1));
            });
            if (!owned) {
                return helpers.respondStatus(res, 403);
            }
            helpers.simpleHttpRequest(endpoints.cardsUrl + "/" + cardId, res, next);
        });
    });

    // No full directory listing — return only the signed-in customer.
    app.get("/customers", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        helpers.simpleHttpRequest(endpoints.customersUrl + "/" + req.session.customerId, res, next);
    });

    // Scoped to the current customer (same as /address).
    app.get("/addresses", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        helpers.simpleHttpRequest(endpoints.customersUrl + '/' + req.session.customerId + '/addresses', res, next);
    });

    app.get("/cards", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        helpers.simpleHttpRequest(endpoints.customersUrl + '/' + req.session.customerId + '/cards', res, next);
    });

    // Account creation goes through /register only.
    app.post("/customers", function(req, res) {
        helpers.respondStatus(res, 405);
    });

    app.post("/addresses", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        req.body.userID = req.session.customerId;

        var options = {
            uri: endpoints.addressUrl,
            method: 'POST',
            json: true,
            body: req.body
        };
        request(options, function(error, response, body) {
            if (error) {
                return next(error);
            }
            helpers.respondSuccessBody(res, JSON.stringify(body));
        });
    });

    app.get("/card", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        var custId = req.session.customerId;
        var options = {
            uri: endpoints.customersUrl + '/' + custId + '/cards',
            method: 'GET',
        };
        request(options, function(error, response, body) {
            if (error) {
                return next(error);
            }
            var data = JSON.parse(body);
            if (data.status_code !== 500 && data._embedded.card.length !== 0 ) {
                var resp = {
                    "number": data._embedded.card[0].longNum.slice(-4)
                };
                return helpers.respondSuccessBody(res, JSON.stringify(resp));
            }
            return helpers.respondSuccessBody(res, JSON.stringify({"status_code": 500}));
        });
    });

    app.get("/address", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        var custId = req.session.customerId;
        var options = {
            uri: endpoints.customersUrl + '/' + custId + '/addresses',
            method: 'GET',
        };
        request(options, function(error, response, body) {
            if (error) {
                return next(error);
            }
            var data = JSON.parse(body);
            if (data.status_code !== 500 && data._embedded.address.length !== 0 ) {
                var resp = data._embedded.address[0];
                return helpers.respondSuccessBody(res, JSON.stringify(resp));
            }
            return helpers.respondSuccessBody(res, JSON.stringify({"status_code": 500}));
        });
    });

    app.post("/cards", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        req.body.userID = req.session.customerId;

        var options = {
            uri: endpoints.cardsUrl,
            method: 'POST',
            json: true,
            body: req.body
        };
        request(options, function(error, response, body) {
            if (error) {
                return next(error);
            }
            helpers.respondSuccessBody(res, JSON.stringify(body));
        });
    });

    app.delete("/customers/:id", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        if (req.params.id !== req.session.customerId) {
            return helpers.respondStatus(res, 403);
        }
        var options = {
            uri: endpoints.customersUrl + "/" + req.session.customerId,
            method: 'DELETE'
        };
        request(options, function(error, response, body) {
            if (error) {
                return next(error);
            }
            helpers.respondSuccessBody(res, JSON.stringify(body));
        });
    });

    app.delete("/addresses/:id", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        var custId = req.session.customerId;
        var addressId = req.params.id;
        request(endpoints.customersUrl + '/' + custId + '/addresses', function(error, response, body) {
            if (error) {
                return next(error);
            }
            var data;
            try {
                data = JSON.parse(body);
            } catch (e) {
                return helpers.respondStatus(res, 502);
            }
            var addresses = (data && data._embedded && data._embedded.address) ? data._embedded.address : [];
            var owned = addresses.some(function(addr) {
                return addr && (addr.id === addressId ||
                    (addr._links && addr._links.self && String(addr._links.self.href).indexOf(addressId) !== -1));
            });
            if (!owned) {
                return helpers.respondStatus(res, 403);
            }
            var options = {
                uri: endpoints.addressUrl + "/" + addressId,
                method: 'DELETE'
            };
            request(options, function(err2, response2, body2) {
                if (err2) {
                    return next(err2);
                }
                helpers.respondSuccessBody(res, JSON.stringify(body2));
            });
        });
    });

    app.delete("/cards/:id", function(req, res, next) {
        if (!requireLogin(req, res)) return;
        var custId = req.session.customerId;
        var cardId = req.params.id;
        request(endpoints.customersUrl + '/' + custId + '/cards', function(error, response, body) {
            if (error) {
                return next(error);
            }
            var data;
            try {
                data = JSON.parse(body);
            } catch (e) {
                return helpers.respondStatus(res, 502);
            }
            var cards = (data && data._embedded && data._embedded.card) ? data._embedded.card : [];
            var owned = cards.some(function(card) {
                return card && (card.id === cardId ||
                    (card._links && card._links.self && String(card._links.self.href).indexOf(cardId) !== -1));
            });
            if (!owned) {
                return helpers.respondStatus(res, 403);
            }
            var options = {
                uri: endpoints.cardsUrl + "/" + cardId,
                method: 'DELETE'
            };
            request(options, function(err2, response2, body2) {
                if (err2) {
                    return next(err2);
                }
                helpers.respondSuccessBody(res, JSON.stringify(body2));
            });
        });
    });

    app.post("/register", function(req, res, next) {
        var options = {
            uri: endpoints.registerUrl,
            method: 'POST',
            json: true,
            body: req.body
        };

        async.waterfall([
                function(callback) {
                    request(options, function(error, response, body) {
                        if (error !== null ) {
                            callback(error);
                            return;
                        }
                        if (response.statusCode == 200 && body != null && body != "") {
                            if (body.error) {
                                callback(body.error);
                                return;
                            }
                            var customerId = body.id;
                            req.session.customerId = customerId;
                            callback(null, customerId);
                            return;
                        }
                        callback(true);
                    });
                },
                function(custId, callback) {
                    var sessionId = req.session.id;
                    var options = {
                        uri: endpoints.cartsUrl + "/" + custId + "/merge" + "?sessionId=" + sessionId,
                        method: 'GET'
                    };
                    request(options, function(error, response, body) {
                        if (error) {
                            if(callback) callback(error);
                            return;
                        }
                        if(callback) callback(null, custId);
                    });
                }
            ],
            function(err, custId) {
                if (err) {
                    console.log("Error with register: " + err);
                    res.status(500);
                    res.end();
                    return;
                }
                res.status(200);
                setLoginCookie(res, req.session.id);
                res.send({id: custId});
                res.end();
                return;
            }
        );
    });

    app.get("/login", function(req, res, next) {
        async.waterfall([
                function(callback) {
                    var options = {
                        headers: {
                            'Authorization': req.get('Authorization')
                        },
                        uri: endpoints.loginUrl
                    };
                    request(options, function(error, response, body) {
                        if (error) {
                            callback(error);
                            return;
                        }
                        if (response.statusCode == 200 && body != null && body != "") {
                            var customerId = JSON.parse(body).user.id;
                            req.session.customerId = customerId;
                            callback(null, customerId);
                            return;
                        }
                        callback(true);
                    });
                },
                function(custId, callback) {
                    var sessionId = req.session.id;
                    var options = {
                        uri: endpoints.cartsUrl + "/" + custId + "/merge" + "?sessionId=" + sessionId,
                        method: 'GET'
                    };
                    request(options, function(error, response, body) {
                        if (error) {
                            console.log(error);
                        }
                        callback(null, custId);
                    });
                }
            ],
            function(err, custId) {
                if (err) {
                    console.log("Error with log in: " + err);
                    res.status(401);
                    res.end();
                    return;
                }
                res.status(200);
                setLoginCookie(res, req.session.id);
                res.send('Cookie is set');
                res.end();
                return;
            });
    });

    module.exports = app;
}());
