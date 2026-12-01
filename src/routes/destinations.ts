import express from 'express';
import { Destination } from '../models/Destination';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const { search, location, sort, page = '1' } = req.query;

        // 1. Build the query object
        let query: any = {};

        // Handle search (checks name or description)
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Handle location (checks the country inside the nested location object)
        // If location is "all" or empty, ignore it
        if (location && location !== 'all' && location !== '') {
            query['location.country'] = { $regex: location, $options: 'i' };
        }

        // 2. Handle Sorting
        let sortOption: any = { createdAt: -1 }; // Default: latest
        if (sort === 'oldest') sortOption = { createdAt: 1 };
        if (sort === 'popular') sortOption = { 'rating.average': -1 };

        // 3. Handle Pagination
        const pageNum = parseInt(page as string, 10);
        const limitNum = 8; // Same as your skeleton loader count
        const skip = (pageNum - 1) * limitNum;

        // 4. Execute query
        const destinations = await Destination.find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(limitNum);

        const total = await Destination.countDocuments(query);
        const totalPages = Math.ceil(total / limitNum);

        res.json({
            destinations,
            pagination: {
                page: pageNum,
                totalPages: totalPages || 1,
                total
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching destinations' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const destination = await Destination.findById(req.params.id);
        if (!destination) return res.status(404).json({ error: 'Not found' });
        res.json(destination);
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching destination' });
    }
});

export default router;