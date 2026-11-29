(function (){
  'use strict';

  var fs     = require("fs")
    , path   = require("path")
    , expect = require("chai").expect

  var root = path.join(__dirname, "..", "public");
  function read(file) { return fs.readFileSync(path.join(root, file), "utf8"); }

  describe("home page", function() {
    var html = read("index.html");

    it("keeps the title the e2e tests expect", function() {
      expect(html).to.match(/<title>\s*WeaveSocks\s*<\/title>/);
    });

    it("still loads the shared topbar, navbar and footer partials", function() {
      ["topbar", "navbar", "footer"].forEach(function (id) {
        expect(html).to.contain('<div id="' + id + '"></div>');
      });
      var js = read("js/home.js");
      ["topbar.html", "navbar.html", "footer.html"].forEach(function (partial) {
        expect(js).to.contain("load('" + partial + "'");
      });
    });

    it("loads client.js (login/register/logout) exactly once, before home.js", function() {
      var matches = html.match(/src="js\/client\.js"/g) || [];
      expect(matches).to.have.length(1);
      expect(html.indexOf("js/client.js")).to.be.below(html.indexOf("js/home.js"));
    });

    it("renders the featured grid from the catalogue API and posts to /cart", function() {
      var js = read("js/home.js");
      expect(html).to.contain('id="hot-grid"');
      expect(js).to.contain("$.getJSON('/catalogue'");
      expect(js).to.match(/url: 'cart',\s*type: 'POST'/);
      expect(js).to.contain("#numItemsInCart");
    });

    it("links to the catalogue", function() {
      expect(html).to.contain('href="category.html"');
    });

    it("scopes every home.css rule to body.home so other pages are unaffected", function() {
      var css = read("css/home.css")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
      var unscoped = [];
      var re = /([^{}]+)\{[^{}]*\}/g, m;
      while ((m = re.exec(css)) !== null) {
        m[1].split(",").forEach(function (sel) {
          sel = sel.replace(/@media[^{]*$/, "").trim();
          if (sel && sel.indexOf("body.home") !== 0 && sel !== "html") {
            unscoped.push(sel);
          }
        });
      }
      expect(unscoped).to.deep.equal([]);
    });
  });
}());
