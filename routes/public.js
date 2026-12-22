const express = require("express");
const router = express.Router();
const homeController = require("../controller/home");
const newsController = require("../controller/news");
const galleryController = require("../controller/gallery");
const artworkController = require("../controller/artwork");
const artistController = require("../controller/artist");
const sitemapController = require("../controller/sitemap");
const noteController = require("../controller/note");
const { isAuth } = require("../middlewares/auth");

router.get("/", homeController.homePage);
router.get("/explore", artworkController.explore);
router.get("/category/:slug", artworkController.explore);
router.get("/artwork/:slug", artworkController.detail);
router.get("/artists", artistController.list);
router.get("/artist/:slug", artistController.detail);
router.get("/news", newsController.list);
router.get("/news/:slug", newsController.detail);
router.get("/gallery", galleryController.page);
router.get("/sitemap", sitemapController.page);
router.post("/notes", isAuth, noteController.add);

module.exports = router;
