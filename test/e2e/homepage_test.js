(function (){
  'use strict';

  require("./config")

  casper.test.begin('Home page looks sexy', 5, function suite(test) {
    casper.start("http://front-end:8080/", function() {
      test.assertTitle("WeaveSocks", "homepage title is the one expected");
      test.assertTextExists("Login", "login link is present");
      test.assertNotVisible("ul.menu li.howdy", "user is not logged in");
      test.assertTextExists("0 items in cart", "cart is empty");
      test.assertTextExists("Socks that earn a second look", "hero headline presents the WeaveSocks home story");
    });

    casper.run(function() {
      test.done();
    });
  });
}());
