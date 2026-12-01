import express from 'express';
import db from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();


// GET PAGE HISTORY
router.get('/:id/history', verifyToken, async (req, res) => {
    try {
        const [pages] = await db.execute(
            'SELECT id FROM pages WHERE id = ? AND owner_id = ?',
            [req.params.id, req.user.id]
        );

        if (pages.length === 0) {
            return res.status(404).json({
                message: 'Page not found.'
            });
        }

        const [history] = await db.execute(
            `SELECT id, page_id, content, created_at
             FROM page_versions
             WHERE page_id = ?
             ORDER BY created_at DESC`,
            [req.params.id]
        );

        res.json(history);
    } catch (error) {
        console.error('Get page history error:', error);
        res.status(500).json({
            message: 'Could not retrieve page history.'
        });
    }
});


// SAVE PAGE HISTORY
router.post('/:id/history', verifyToken, async (req, res) => {
    try {
        const [pages] = await db.execute(
            'SELECT id FROM pages WHERE id = ? AND owner_id = ?',
            [req.params.id, req.user.id]
        );

        if (pages.length === 0) {
            return res.status(404).json({
                message: 'Page not found.'
            });
        }

        const snapshot = req.body;

        const [result] = await db.execute(
            `INSERT INTO page_versions (page_id, content)
             VALUES (?, ?)`,
            [req.params.id, JSON.stringify(snapshot)]
        );

        res.status(201).json({
            id: result.insertId,
            message: 'Page history saved.'
        });
    } catch (error) {
        console.error('Save page history error:', error);
        res.status(500).json({
            message: 'Could not save page history.'
        });
    }
});



// GET ALL PAGES
router.get('/', verifyToken, async (req, res) => {
    try {
        const [pages] = await db.execute(
            `SELECT *
             FROM pages
             WHERE owner_id = ? AND deleted_at IS NULL
             ORDER BY position ASC, created_at ASC`,
            [req.user.id]
        );

        res.json(pages);
    } catch (error) {
        console.error('Get pages error:', error);
        res.status(500).json({
            message: 'Could not retrieve pages.'
        });
    }
});


// GET TRASHED PAGES
router.get('/trash', verifyToken, async (req, res) => {
    try {
        const [pages] = await db.execute(
            `SELECT *
             FROM pages
             WHERE owner_id = ? AND deleted_at IS NOT NULL
             ORDER BY deleted_at DESC`,
            [req.user.id]
        );

        res.json(pages);
    } catch (error) {
        console.error('Get trash error:', error);

        res.status(500).json({
            message: 'Could not retrieve trashed pages.'
        });
    }
});

// CREATE NEW PAGE
router.post('/', verifyToken, async (req, res) => {
    try {
        const {
            title,
            icon,
            cover,
            content,
            status,
            dueDate,
            favorite,
            searchText,
            parentId,
            position
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Page title is required.'
            });
        }

        const [result] = await db.execute(
            `INSERT INTO pages
            (owner_id, parent_id, title, icon, cover, content,
             status, due_date, favorite, search_text, position)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.id,
                parentId || null,
                title.trim(),
                icon || null,
                cover || null,
                content || '',
                status || 'Not started',
                dueDate || null,
                favorite ?? false,
                searchText || '',
                position ?? 0
            ]
        );

        const [newPages] = await db.execute(
            'SELECT * FROM pages WHERE id = ? AND owner_id = ?',
            [result.insertId, req.user.id]
        );

        res.status(201).json(newPages[0]);

    } catch (error) {
        console.error('Create page error:', error);

        res.status(500).json({
            message: 'Could not create page.'
        });
    }
});


// UPDATE EXISTING PAGE
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const {
            title,
            icon,
            cover,
            content,
            status,
            dueDate,
            favorite,
            searchText,
            parentId,
            position
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Page title is required.'
            });
        }

        const [result] = await db.execute(
            `UPDATE pages
             SET title = ?,
                 icon = ?,
                 cover = ?,
                 content = ?,
                 status = ?,
                 due_date = ?,
                 favorite = ?,
                 search_text = ?,
                 parent_id = ?,
                 position = ?
             WHERE id = ? AND owner_id = ? AND deleted_at IS NULL`,
            [
                title.trim(),
                icon || null,
                cover || null,
                content || '',
                status || 'Not started',
                dueDate || null,
                favorite ?? false,
                searchText || '',
                parentId || null,
                position ?? 0,
                req.params.id,
                req.user.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Page not found.'
            });
        }

        const [updatedPages] = await db.execute(
            'SELECT * FROM pages WHERE id = ? AND owner_id = ?',
            [req.params.id, req.user.id]
        );

        res.json(updatedPages[0]);

    } catch (error) {
        console.error('Update page error:', error);

        res.status(500).json({
            message: 'Could not update page.'
        });
    }
});


// MOVE PAGE TO TRASH
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const [result] = await db.execute(
            `UPDATE pages
             SET deleted_at = CURRENT_TIMESTAMP
             WHERE id = ? AND owner_id = ? AND deleted_at IS NULL`,
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Page not found.'
            });
        }

        res.json({
            message: 'Page moved to trash.'
        });

    } catch (error) {
        console.error('Delete page error:', error);

        res.status(500).json({
            message: 'Could not move page to trash.'
        });
    }
});

// RESTORE PAGE FROM TRASH
router.patch('/:id/restore', verifyToken, async (req, res) => {
    try {
        const [result] = await db.execute(
            `UPDATE pages
             SET deleted_at = NULL
             WHERE id = ? AND owner_id = ? AND deleted_at IS NOT NULL`,
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Page not found in trash.'
            });
        }

        res.json({
            message: 'Page restored successfully.'
        });

    } catch (error) {
        console.error('Restore page error:', error);

        res.status(500).json({
            message: 'Could not restore page.'
        });
    }
});

// PERMANENTLY DELETE PAGE
router.delete('/:id/permanent', verifyToken, async (req, res) => {
    try {
        const [result] = await db.execute(
            `DELETE FROM pages
             WHERE id = ? AND owner_id = ? AND deleted_at IS NOT NULL`,
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Page not found in trash.'
            });
        }

        res.json({
            message: 'Page permanently deleted.'
        });

    } catch (error) {
        console.error('Permanent delete error:', error);

        res.status(500).json({
            message: 'Could not permanently delete page.'
        });
    }
});

export default router;