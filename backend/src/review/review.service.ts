import { NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';

export class ReviewService {
  // Add Review
  async createReview(data: CreateReviewDto) {
    return prisma.review.create({
        data: {
        rating: data.rating,
        comment: data.comment,
        user: {
            connect: { userId: data.userId },
        },
        arena: {
            connect: { arenaId: data.arenaId },
        },
        },
    });
    }

  // Get all reviews by Arena ID
  async getReviewsByArena(arenaId: number) {
    return prisma.review.findMany({
      where: { arenaId },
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
  }

  // Update review by reviewId
  async updateReview(reviewId: number, data: UpdateReviewDto) {
    const review = await prisma.review.findUnique({
      where: { reviewId },
    });

    if (!review) throw new NotFoundException('Review not found');

    return prisma.review.update({
      where: { reviewId },
      data,
    });
  }

  // Delete review by reviewId
  async deleteReview(reviewId: number) {
    const review = await prisma.review.findUnique({
      where: { reviewId },
    });

    if (!review) throw new NotFoundException('Review not found');

    return prisma.review.delete({
      where: { reviewId },
    });
  }
}