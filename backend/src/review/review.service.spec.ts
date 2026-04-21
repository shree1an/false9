import { NotFoundException } from '@nestjs/common';
import { ReviewService } from './review.service.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    review: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

import { prisma } from '../lib/prisma.js';

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('ReviewService', () => {
  let reviewService: ReviewService;

  const mockReview = {
    reviewId: 1,
    rating: 5,
    comment: 'Great arena!',
    userId: 10,
    arenaId: 5,
    createdAt: new Date('2024-01-01'),
  } as any;

  const mockReviewWithUser = {
    ...mockReview,
    user: {
      userId: 10,
      userName: 'John Doe',
      profileImage: 'avatar.jpg',
    },
  } as any;

  beforeEach(() => {
    reviewService = new ReviewService();
    jest.clearAllMocks();
  });

  // ─── createReview() ───────────────────────────────────────────────────────

  describe('createReview()', () => {
    const createReviewDto = {
      rating: 5,
      comment: 'Great arena!',
      userId: 10,
      arenaId: 5,
    } as any;

    it('should create and return a new review', async () => {
      (prisma.review.create as jest.Mock).mockResolvedValue(mockReview);

      const result = await reviewService.createReview(createReviewDto);

      expect(prisma.review.create).toHaveBeenCalledWith({
        data: {
          rating: createReviewDto.rating,
          comment: createReviewDto.comment,
          user: {
            connect: { userId: createReviewDto.userId },
          },
          arena: {
            connect: { arenaId: createReviewDto.arenaId },
          },
        },
      });
      expect(result).toBe(mockReview);
    });

    it('should create review with only rating (no comment)', async () => {
      const dtoWithoutComment = {
        rating: 4,
        userId: 10,
        arenaId: 5,
      } as any;

      const reviewWithoutComment = { ...mockReview, rating: 4, comment: undefined };
      (prisma.review.create as jest.Mock).mockResolvedValue(reviewWithoutComment);

      const result = await reviewService.createReview(dtoWithoutComment);

      expect(prisma.review.create).toHaveBeenCalledWith({
        data: {
          rating: 4,
          comment: undefined,
          user: { connect: { userId: 10 } },
          arena: { connect: { arenaId: 5 } },
        },
      });
      expect(result.rating).toBe(4);
    });
  });

  // ─── getReviewsByArena() ──────────────────────────────────────────────────

  describe('getReviewsByArena()', () => {
    it('should return all reviews for a specific arena with user details', async () => {
      const mockReviews = [mockReviewWithUser, { ...mockReviewWithUser, reviewId: 2 }] as any;
      (prisma.review.findMany as jest.Mock).mockResolvedValue(mockReviews);

      const result = await reviewService.getReviewsByArena(5);

      expect(prisma.review.findMany).toHaveBeenCalledWith({
        where: { arenaId: 5 },
        include: {
          user: {
            select: {
              userId: true,
              userName: true,
              profileImage: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toBe(mockReviews);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when arena has no reviews', async () => {
      (prisma.review.findMany as jest.Mock).mockResolvedValue([]);

      const result = await reviewService.getReviewsByArena(999);

      expect(result).toEqual([]);
    });

    it('should order reviews by createdAt descending', async () => {
      const oldReview = { ...mockReviewWithUser, reviewId: 1, createdAt: new Date('2024-01-01') };
      const newReview = { ...mockReviewWithUser, reviewId: 2, createdAt: new Date('2024-01-15') };
      (prisma.review.findMany as jest.Mock).mockResolvedValue([newReview, oldReview]);

      const result = await reviewService.getReviewsByArena(5);

      expect(result[0].reviewId).toBe(2); // Newer review first
      expect(result[1].reviewId).toBe(1);
    });
  });

  // ─── updateReview() ───────────────────────────────────────────────────────

  describe('updateReview()', () => {
    const updateDto = {
      rating: 4,
      comment: 'Updated comment',
    } as any;

    it('should update and return the review', async () => {
      const updatedReview = { ...mockReview, rating: 4, comment: 'Updated comment' } as any;
      (prisma.review.findUnique as jest.Mock).mockResolvedValue(mockReview);
      (prisma.review.update as jest.Mock).mockResolvedValue(updatedReview);

      const result = await reviewService.updateReview(1, updateDto);

      expect(prisma.review.findUnique).toHaveBeenCalledWith({
        where: { reviewId: 1 },
      });
      expect(prisma.review.update).toHaveBeenCalledWith({
        where: { reviewId: 1 },
        data: updateDto,
      });
      expect(result).toBe(updatedReview);
    });

    it('should throw NotFoundException if review does not exist', async () => {
      (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(reviewService.updateReview(999, updateDto))
        .rejects.toThrow(new NotFoundException('Review not found'));

      expect(prisma.review.update).not.toHaveBeenCalled();
    });

    it('should update only rating', async () => {
      const updatedReview = { ...mockReview, rating: 3 } as any;
      (prisma.review.findUnique as jest.Mock).mockResolvedValue(mockReview);
      (prisma.review.update as jest.Mock).mockResolvedValue(updatedReview);

      const result = await reviewService.updateReview(1, { rating: 3 });

      expect(prisma.review.update).toHaveBeenCalledWith({
        where: { reviewId: 1 },
        data: { rating: 3 },
      });
      expect(result.rating).toBe(3);
    });

    it('should update only comment', async () => {
      const updatedReview = { ...mockReview, comment: 'New comment' } as any;
      (prisma.review.findUnique as jest.Mock).mockResolvedValue(mockReview);
      (prisma.review.update as jest.Mock).mockResolvedValue(updatedReview);

      const result = await reviewService.updateReview(1, { comment: 'New comment' });

      expect(prisma.review.update).toHaveBeenCalledWith({
        where: { reviewId: 1 },
        data: { comment: 'New comment' },
      });
      expect(result.comment).toBe('New comment');
    });
  });

  // ─── deleteReview() ───────────────────────────────────────────────────────

  describe('deleteReview()', () => {
    it('should delete and return the review', async () => {
      (prisma.review.findUnique as jest.Mock).mockResolvedValue(mockReview);
      (prisma.review.delete as jest.Mock).mockResolvedValue(mockReview);

      const result = await reviewService.deleteReview(1);

      expect(prisma.review.findUnique).toHaveBeenCalledWith({
        where: { reviewId: 1 },
      });
      expect(prisma.review.delete).toHaveBeenCalledWith({
        where: { reviewId: 1 },
      });
      expect(result).toBe(mockReview);
    });

    it('should throw NotFoundException if review does not exist', async () => {
      (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(reviewService.deleteReview(999))
        .rejects.toThrow(new NotFoundException('Review not found'));

      expect(prisma.review.delete).not.toHaveBeenCalled();
    });
  });
});