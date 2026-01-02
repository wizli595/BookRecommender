import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RecommendationsService } from './recommendations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('recommendations')
@Controller('recommendations')
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @Get('for-me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get personalized recommendations for current user' })
  @ApiResponse({ status: 200, description: 'Recommendations retrieved successfully' })
  getRecommendationsForUser(
    @CurrentUser('userId') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const pageNum = Math.max(1, Math.floor(Number(page) || 1));
    const limitNum = Math.max(1, Math.floor(Number(limit) || 12));
    return this.recommendationsService.getRecommendationsForUser(userId, pageNum, limitNum);
  }

  @Get('similar/:bookId')
  @ApiOperation({ summary: 'Get books similar to a specific book' })
  @ApiResponse({ status: 200, description: 'Similar books retrieved successfully' })
  getSimilarBooks(
    @Param('bookId') bookId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const pageNum = Math.max(1, Math.floor(Number(page) || 1));
    const limitNum = Math.max(1, Math.floor(Number(limit) || 12));
    return this.recommendationsService.getSimilarBooks(bookId, pageNum, limitNum);
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending books (most interactions in last 30 days)' })
  @ApiResponse({ status: 200, description: 'Trending books retrieved successfully' })
  getTrendingBooks(@Query('page') page?: number, @Query('limit') limit?: number) {
    const pageNum = Math.max(1, Math.floor(Number(page) || 1));
    const limitNum = Math.max(1, Math.floor(Number(limit) || 12));
    return this.recommendationsService.getTrendingBooks(pageNum, limitNum);
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get popular books (most interactions overall)' })
  @ApiResponse({ status: 200, description: 'Popular books retrieved successfully' })
  getPopularBooks(@Query('page') page?: number, @Query('limit') limit?: number) {
    const pageNum = Math.max(1, Math.floor(Number(page) || 1));
    const limitNum = Math.max(1, Math.floor(Number(limit) || 12));
    return this.recommendationsService.getPopularBooks(pageNum, limitNum);
  }
}
