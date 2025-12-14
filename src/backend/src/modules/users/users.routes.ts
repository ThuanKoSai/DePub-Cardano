import { Router } from 'express'
import { UserController } from './user.controller'
import { BookController } from './book.controller'
import { authMiddleware } from '../../auth/auth.middleware'

const router = Router()
const userController = new UserController()
const bookController = new BookController()

// User routes
router.get('/users/:address', (req, res) => userController.getProfile(req, res))
router.put('/users/:address', authMiddleware, (req, res) => userController.updateProfile(req, res))
router.get('/users/:address/books', (req, res) => userController.getOwnedBooks(req, res))
router.post('/users/:address/bookmarks', authMiddleware, (req, res) => userController.addBookmark(req, res))
router.delete('/users/:address/bookmarks/:bookId', authMiddleware, (req, res) => userController.removeBookmark(req, res))

// Book routes
router.get('/books', (req, res) => bookController.getAll(req, res))
router.get('/books/search', (req, res) => bookController.search(req, res))
router.get('/books/:id', (req, res) => bookController.getById(req, res))
router.get('/books/author/:author', (req, res) => bookController.getByAuthor(req, res))

// Comment routes
router.post('/books/:id/comments', authMiddleware, (req, res) => bookController.addComment(req, res))
router.get('/books/:id/comments', (req, res) => bookController.getComments(req, res))

export { router as usersRouter }
