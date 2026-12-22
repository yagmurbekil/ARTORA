const categoryController = require("../controller/category");
const artworkController = require("../controller/artwork");
const orderController = require("../controller/order");
const noteController = require("../controller/note");
const galleryController = require("../controller/gallery");
const userController = require("../controller/user");
const announcementController = require("../controller/announcement");
const upload = require("../middlewares/upload");
const adminController = require("../controller/admin");
const express = require("express");
const router = express.Router();
const { isAuth, isAdmin } = require("../middlewares/auth");

router.use(isAuth, isAdmin);

router.get("/", adminController.dashboard);
router.get("/announcements", announcementController.list);
router.get("/announcements/add", announcementController.addPage);
router.post("/announcements/add", upload, announcementController.add);
router.get("/announcements/edit/:id", announcementController.editPage);
router.post("/announcements/edit/:id", upload, announcementController.edit);
router.post("/announcements/delete/:id", announcementController.remove);

router.get("/gallery", galleryController.list);
router.get("/gallery/add", galleryController.addPage);
router.post("/gallery/add", upload, galleryController.add);
router.get("/gallery/edit/:id", galleryController.editPage);
router.post("/gallery/edit/:id", upload, galleryController.edit);
router.post("/gallery/delete/:id", galleryController.remove);

router.get("/categories", categoryController.list);
router.post("/categories/add", categoryController.add);
router.get("/categories/edit/:id", categoryController.editPage);
router.post("/categories/edit/:id", categoryController.edit);
router.post("/categories/delete/:id", categoryController.remove);

router.get("/artworks", artworkController.adminList);
router.post("/artworks/toggle/:id", artworkController.adminToggle);
router.post("/artworks/delete/:id", artworkController.adminRemove);

router.get("/orders", orderController.adminList);
router.post("/orders/status/:id", orderController.changeStatus);

router.get("/notes", noteController.adminList);
router.post("/notes/delete/:id", noteController.adminRemove);

router.get("/users", userController.list);
router.post("/users/role/:id", userController.changeRole);

module.exports = router;