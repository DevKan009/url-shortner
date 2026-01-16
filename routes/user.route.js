import express from 'express';
import * as controllers from '../controllers/user.controller.js';
import { ensureAuthenticated } from '../middlewares/authentication.middleware.js';

const router = express.Router();

router.post('/signup',controllers.signup);
router.post('/login', controllers.login);
router.post('/shorten', ensureAuthenticated,controllers.shorten);
router.get('/:shortcode', controllers.short);
router.get('/urls', ensureAuthenticated, controllers.getAllurls );


export default router;