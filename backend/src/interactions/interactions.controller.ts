import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  Body,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InteractionsService } from './interactions.service';
import { ReactToBookDto } from './dto/react-to-book.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ReactionType } from './types/reaction.enum';

@ApiTags('interactions')
@Controller('interactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class InteractionsController {
  constructor(private readonly interactionsService: InteractionsService) {}

  @Post('books/:bookId/react')
  @ApiOperation({ summary: 'React to a book (LIKES/HATES/LOVES)' })
  @ApiResponse({ status: 201, description: 'Reaction added successfully' })
  reactToBook(
    @CurrentUser('userId') userId: string,
    @Param('bookId') bookId: string,
    @Body() reactDto: ReactToBookDto,
  ) {
    return this.interactionsService.reactToBook(
      userId,
      bookId,
      reactDto.reactionType,
    );
  }

  @Delete('books/:bookId/react')
  @ApiOperation({ summary: 'Remove reaction from a book' })
  @ApiResponse({ status: 200, description: 'Reaction removed successfully' })
  removeReaction(
    @CurrentUser('userId') userId: string,
    @Param('bookId') bookId: string,
  ) {
    return this.interactionsService.removeReaction(userId, bookId);
  }

  @Post('books/:bookId/favorite')
  @ApiOperation({ summary: 'Add book to favorites' })
  @ApiResponse({ status: 201, description: 'Book added to favorites' })
  addFavorite(
    @CurrentUser('userId') userId: string,
    @Param('bookId') bookId: string,
  ) {
    return this.interactionsService.addFavorite(userId, bookId);
  }

  @Delete('books/:bookId/favorite')
  @ApiOperation({ summary: 'Remove book from favorites' })
  @ApiResponse({ status: 200, description: 'Book removed from favorites' })
  removeFavorite(
    @CurrentUser('userId') userId: string,
    @Param('bookId') bookId: string,
  ) {
    return this.interactionsService.removeFavorite(userId, bookId);
  }

  @Get('my-reactions')
  @ApiOperation({ summary: 'Get my reactions to books' })
  @ApiResponse({ status: 200, description: 'Reactions retrieved successfully' })
  getMyReactions(@CurrentUser('userId') userId: string) {
    return this.interactionsService.getMyReactions(userId);
  }

  @Get('my-favorites')
  @ApiOperation({ summary: 'Get my favorite books' })
  @ApiResponse({ status: 200, description: 'Favorites retrieved successfully' })
  getMyFavorites(@CurrentUser('userId') userId: string) {
    return this.interactionsService.getMyFavorites(userId);
  }

  @Get('books/:bookId/reactions-summary')
  @ApiOperation({ summary: 'Get reactions summary for a book' })
  @ApiResponse({ status: 200, description: 'Summary retrieved successfully' })
  getBookReactionsSummary(@Param('bookId') bookId: string) {
    return this.interactionsService.getBookReactionsSummary(bookId);
  }

  @Get('books/:bookId/users-reacted')
  @ApiOperation({ summary: 'Get users who reacted to a book' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  getUsersWhoReacted(
    @Param('bookId') bookId: string,
    @Query('type') reactionType: ReactionType,
  ) {
    return this.interactionsService.getUsersWhoReacted(bookId, reactionType);
  }

  @Get('books/:bookId/users-favorited')
  @ApiOperation({ summary: 'Get users who favorited a book' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  getUsersWhoFavorited(@Param('bookId') bookId: string) {
    return this.interactionsService.getUsersWhoFavorited(bookId);
  }
}
