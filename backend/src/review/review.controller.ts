import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ReviewService } from './review.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  // ─────────────────────────────
  // Create Review
  // ─────────────────────────────
  @Post()
  create(@Body() dto: CreateReviewDto) {
    return this.reviewService.createReview(dto);
  }

  // ─────────────────────────────
  // Get all reviews by Arena ID
  // ─────────────────────────────
  @Get('arena/:arenaId')
  getByArena(
    @Param('arenaId', ParseIntPipe) arenaId: number,
  ) {
    return this.reviewService.getReviewsByArena(arenaId);
  }

  // ─────────────────────────────
  // Update Review
  // ─────────────────────────────
  @Patch(':reviewId')
  update(
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.reviewService.updateReview(reviewId, dto);
  }

  // ─────────────────────────────
  // Delete Review
  // ─────────────────────────────
  @Delete(':reviewId')
  delete(
    @Param('reviewId', ParseIntPipe) reviewId: number,
  ) {
    return this.reviewService.deleteReview(reviewId);
  }
}