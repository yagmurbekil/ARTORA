const express = require("express");
const router = express.Router();
const { isAuth } = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const ownArtwork = require("../middlewares/ownArtwork");
const artworkController = require("../controller/artwork");
const artistController = require("../controller/artist");
const favoriteController = require("../controller/favorite");
const cartController = require("../controller/cart");
const orderController = require("../controller/order");

router.use(isAuth);

router.get("/", artworkController.mine);
router.get("/artworks/add", artworkController.addPage);
router.post("/artworks/add", upload, artworkController.add);
router.get("/artworks/edit/:id", ownArtwork, artworkController.editPage);
router.post("/artworks/edit/:id", ownArtwork, upload, artworkController.edit);
router.post("/artworks/delete/:id", ownArtwork, artworkController.remove);

router.get("/profile", artistController.profilePage);
router.post("/profile", upload, artistController.saveProfile);

router.get("/favorites", favoriteController.list);
router.post("/favorites/:id", favoriteController.toggle);

router.get("/cart", cartController.page);
router.post("/cart/add/:id", cartController.add);
router.post("/cart/remove/:id", cartController.remove);

router.get("/orders", orderController.mine);
router.post("/orders", cartController.checkout);

module.exports = router;
