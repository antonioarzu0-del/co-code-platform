import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { 
  Star, 
  MessageSquare, 
  ThumbsUp, 
  ThumbsDown, 
  Reply, 
  Flag, 
  Check, 
  X, 
  Eye,
  TrendingUp,
  Users,
  AlertTriangle
} from 'lucide-react';

interface ReviewManagerProps {
  siteId: string;
}

interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  helpful: number;
  notHelpful: number;
  status: 'approved' | 'pending' | 'rejected' | 'flagged';
  createdAt: string;
  updatedAt?: string;
  response?: {
    content: string;
    authorName: string;
    createdAt: string;
  };
  images?: string[];
  metadata: Record<string, any>;
}

interface Question {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  customerEmail: string;
  question: string;
  answer?: {
    content: string;
    authorName: string;
    createdAt: string;
  };
  status: 'pending' | 'answered' | 'archived';
  helpful: number;
  notHelpful: number;
  createdAt: string;
  updatedAt?: string;
}

interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  pendingReviews: number;
  totalQuestions: number;
  pendingQuestions: number;
  responseRate: number;
}

export function ReviewManager({ siteId }: ReviewManagerProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
  const [responseText, setResponseText] = useState('');

  // Mock data
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: '1',
      productId: '1',
      productName: 'Premium Web Design Course',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      rating: 5,
      title: 'Excellent course!',
      comment: 'This course exceeded my expectations. The content is well-structured and easy to follow. I learned so much about modern web design principles.',
      verified: true,
      helpful: 12,
      notHelpful: 1,
      status: 'approved',
      createdAt: '2024-01-15T10:30:00Z',
      response: {
        content: 'Thank you for the wonderful review! We\'re thrilled that you found the course helpful.',
        authorName: 'Course Team',
        createdAt: '2024-01-16T09:00:00Z'
      },
      images: ['https://images.unsplash.com/photo-1516321318423-f06f85e504b3'],
      metadata: {}
    },
    {
      id: '2',
      productId: '2',
      productName: 'Designer T-Shirt',
      customerName: 'Jane Smith',
      customerEmail: 'jane@example.com',
      rating: 4,
      title: 'Great quality shirt',
      comment: 'The fabric is soft and the design looks great. Fits perfectly. Only minor issue is that it wrinkled a bit after washing.',
      verified: true,
      helpful: 8,
      notHelpful: 0,
      status: 'approved',
      createdAt: '2024-01-12T14:20:00Z',
      metadata: {}
    },
    {
      id: '3',
      productId: '1',
      productName: 'Premium Web Design Course',
      customerName: 'Bob Johnson',
      customerEmail: 'bob@example.com',
      rating: 2,
      title: 'Not what I expected',
      comment: 'The course was too basic for my level. I was hoping for more advanced techniques.',
      verified: false,
      helpful: 2,
      notHelpful: 5,
      status: 'pending',
      createdAt: '2024-01-20T16:45:00Z',
      metadata: {}
    }
  ]);

  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      productId: '1',
      productName: 'Premium Web Design Course',
      customerName: 'Alice Brown',
      customerEmail: 'alice@example.com',
      question: 'Is this course suitable for complete beginners with no prior web design experience?',
      answer: {
        content: 'Yes! This course is designed to take you from complete beginner to confident web designer. We start with the fundamentals and gradually build up to more advanced concepts.',
        authorName: 'Course Instructor',
        createdAt: '2024-01-18T11:00:00Z'
      },
      status: 'answered',
      helpful: 15,
      notHelpful: 1,
      createdAt: '2024-01-17T09:30:00Z'
    },
    {
      id: '2',
      productId: '2',
      productName: 'Designer T-Shirt',
      customerName: 'Charlie Wilson',
      customerEmail: 'charlie@example.com',
      question: 'What are the care instructions for this shirt? Can I machine wash it?',
      status: 'pending',
      helpful: 0,
      notHelpful: 0,
      createdAt: '2024-01-21T13:15:00Z'
    },
    {
      id: '3',
      productId: '1',
      productName: 'Premium Web Design Course',
      customerName: 'Diana Davis',
      customerEmail: 'diana@example.com',
      question: 'How long will I have access to the course materials after purchase?',
      status: 'pending',
      helpful: 0,
      notHelpful: 0,
      createdAt: '2024-01-22T08:45:00Z'
    }
  ]);

  const [stats] = useState<ReviewStats>({
    totalReviews: 45,
    averageRating: 4.3,
    pendingReviews: 8,
    totalQuestions: 23,
    pendingQuestions: 5,
    responseRate: 89.2
  });

  const handleReviewAction = (reviewId: string, action: 'approve' | 'reject' | 'flag') => {
    setReviews(reviews.map(review => 
      review.id === reviewId 
        ? { ...review, status: action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'flagged' }
        : review
    ));
  };

  const handleReviewResponse = (reviewId: string, response: string) => {
    setReviews(reviews.map(review => 
      review.id === reviewId 
        ? { 
            ...review, 
            response: {
              content: response,
              authorName: 'Store Owner',
              createdAt: new Date().toISOString()
            }
          }
        : review
    ));
    setSelectedReview(null);
    setIsReviewDialogOpen(false);
    setResponseText('');
  };

  const handleQuestionAnswer = (questionId: string, answer: string) => {
    setQuestions(questions.map(question => 
      question.id === questionId 
        ? { 
            ...question, 
            answer: {
              content: answer,
              authorName: 'Store Owner',
              createdAt: new Date().toISOString()
            },
            status: 'answered'
          }
        : question
    ));
    setSelectedQuestion(null);
    setIsQuestionDialogOpen(false);
    setResponseText('');
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      approved: 'default',
      pending: 'secondary',
      rejected: 'destructive',
      flagged: 'destructive',
      answered: 'default',
      archived: 'outline'
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const renderStars = (rating: number, size = 'sm') => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const openReviewDialog = (review: Review) => {
    setSelectedReview(review);
    setResponseText(review.response?.content || '');
    setIsReviewDialogOpen(true);
  };

  const openQuestionDialog = (question: Question) => {
    setSelectedQuestion(question);
    setResponseText(question.answer?.content || '');
    setIsQuestionDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Reviews & Q&A Management</h2>
          <p className="text-muted-foreground">Manage customer reviews, ratings, and product questions</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">{stats.averageRating}</div>
                  {renderStars(Math.round(stats.averageRating))}
                </div>
                <p className="text-xs text-muted-foreground">Based on {stats.totalReviews} reviews</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingReviews}</div>
                <p className="text-xs text-muted-foreground">Awaiting moderation</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.responseRate}%</div>
                <p className="text-xs text-muted-foreground">Questions answered</p>
              </CardContent>
            </Card>
          </div>

          {/* Rating Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Rating Distribution</CardTitle>
              <CardDescription>How customers are rating your products</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[5, 4, 3, 2, 1].map(rating => {
                  const count = reviews.filter(r => r.rating === rating && r.status === 'approved').length;
                  const percentage = reviews.length > 0 ? (count / reviews.filter(r => r.status === 'approved').length) * 100 : 0;
                  
                  return (
                    <div key={rating} className="flex items-center gap-4">
                      <div className="flex items-center gap-2 w-20">
                        <span className="text-sm font-medium">{rating}</span>
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      </div>
                      <div className="flex-1">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="w-12 text-right">
                        <span className="text-sm text-muted-foreground">{count}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reviews.slice(0, 3).map(review => (
                    <div key={review.id} className="flex gap-3 p-3 border rounded-lg">
                      <Avatar>
                        <AvatarFallback>{review.customerName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{review.customerName}</span>
                          {renderStars(review.rating)}
                          {getStatusBadge(review.status)}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{review.comment}</p>
                        <p className="text-xs text-muted-foreground mt-1">{review.productName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {questions.slice(0, 3).map(question => (
                    <div key={question.id} className="flex gap-3 p-3 border rounded-lg">
                      <Avatar>
                        <AvatarFallback>{question.customerName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{question.customerName}</span>
                          {getStatusBadge(question.status)}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{question.question}</p>
                        <p className="text-xs text-muted-foreground mt-1">{question.productName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Reviews</CardTitle>
              <CardDescription>Moderate and respond to customer reviews</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Review</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar>
                            <AvatarFallback>{review.customerName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{review.customerName}</p>
                            <p className="text-xs text-muted-foreground">{review.customerEmail}</p>
                            {review.verified && (
                              <Badge variant="outline" className="text-xs mt-1">Verified</Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium">{review.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {renderStars(review.rating)}
                          <p className="text-xs text-muted-foreground">
                            {review.helpful} helpful, {review.notHelpful} not helpful
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="font-medium text-sm">{review.title}</p>
                          <p className="text-sm text-muted-foreground line-clamp-2">{review.comment}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(review.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {review.status === 'pending' && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleReviewAction(review.id, 'approve')}
                                title="Approve"
                              >
                                <Check className="h-4 w-4 text-green-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleReviewAction(review.id, 'reject')}
                                title="Reject"
                              >
                                <X className="h-4 w-4 text-red-600" />
                              </Button>
                            </>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openReviewDialog(review)}
                            title="Respond"
                          >
                            <Reply className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleReviewAction(review.id, 'flag')}
                            title="Flag"
                          >
                            <Flag className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="questions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Questions</CardTitle>
              <CardDescription>Answer customer questions about your products</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Question</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Helpful</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {questions.map((question) => (
                    <TableRow key={question.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar>
                            <AvatarFallback>{question.customerName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{question.customerName}</p>
                            <p className="text-xs text-muted-foreground">{question.customerEmail}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium">{question.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(question.createdAt).toLocaleDateString()}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="text-sm text-muted-foreground">{question.question}</p>
                          {question.answer && (
                            <div className="mt-2 p-2 bg-muted rounded text-xs">
                              <p className="font-medium">{question.answer.authorName}:</p>
                              <p>{question.answer.content}</p>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(question.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <div className="flex items-center gap-1">
                            <ThumbsUp className="h-3 w-3" />
                            <span>{question.helpful}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <ThumbsDown className="h-3 w-3" />
                            <span>{question.notHelpful}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openQuestionDialog(question)}
                        >
                          <Reply className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Review Settings</CardTitle>
              <CardDescription>Configure how reviews and questions work on your site</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-approve Reviews</Label>
                      <p className="text-sm text-muted-foreground">Automatically approve reviews from verified customers</p>
                    </div>
                    <Switch />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Require Purchase for Reviews</Label>
                      <p className="text-sm text-muted-foreground">Only allow reviews from customers who purchased the product</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Allow Review Images</Label>
                      <p className="text-sm text-muted-foreground">Let customers upload images with their reviews</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Send Review Reminders</Label>
                      <p className="text-sm text-muted-foreground">Email customers to request reviews after purchase</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="review-reminder-days">Review Reminder Delay (days)</Label>
                    <Input
                      id="review-reminder-days"
                      type="number"
                      defaultValue="7"
                      min="1"
                      max="30"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="min-rating-display">Minimum Rating to Display</Label>
                    <Select defaultValue="1">
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Star and above</SelectItem>
                        <SelectItem value="2">2 Stars and above</SelectItem>
                        <SelectItem value="3">3 Stars and above</SelectItem>
                        <SelectItem value="4">4 Stars and above</SelectItem>
                        <SelectItem value="5">5 Stars only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="max-review-length">Maximum Review Length</Label>
                    <Input
                      id="max-review-length"
                      type="number"
                      defaultValue="1000"
                      min="100"
                      max="5000"
                      className="mt-1"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Show Review Statistics</Label>
                      <p className="text-sm text-muted-foreground">Display average rating and review count on products</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Button>Save Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Review Response Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Respond to Review</DialogTitle>
            <DialogDescription>
              Craft a thoughtful response to {selectedReview?.customerName}'s review
            </DialogDescription>
          </DialogHeader>
          
          {selectedReview && (
            <div className="space-y-4">
              {/* Original Review */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Avatar>
                    <AvatarFallback>{selectedReview.customerName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{selectedReview.customerName}</p>
                    {renderStars(selectedReview.rating)}
                  </div>
                </div>
                <p className="font-medium">{selectedReview.title}</p>
                <p className="text-sm text-muted-foreground">{selectedReview.comment}</p>
              </div>

              {/* Response */}
              <div>
                <Label htmlFor="response">Your Response</Label>
                <Textarea
                  id="response"
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Write a professional response to this review..."
                  rows={4}
                  className="mt-1"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => handleReviewResponse(selectedReview.id, responseText)}
                  disabled={!responseText.trim()}
                >
                  {selectedReview.response ? 'Update Response' : 'Post Response'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Question Answer Dialog */}
      <Dialog open={isQuestionDialogOpen} onOpenChange={setIsQuestionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Answer Question</DialogTitle>
            <DialogDescription>
              Provide a helpful answer to {selectedQuestion?.customerName}'s question
            </DialogDescription>
          </DialogHeader>
          
          {selectedQuestion && (
            <div className="space-y-4">
              {/* Original Question */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Avatar>
                    <AvatarFallback>{selectedQuestion.customerName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <p className="font-medium">{selectedQuestion.customerName}</p>
                </div>
                <p className="text-sm text-muted-foreground">{selectedQuestion.question}</p>
              </div>

              {/* Answer */}
              <div>
                <Label htmlFor="answer">Your Answer</Label>
                <Textarea
                  id="answer"
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Provide a helpful and detailed answer..."
                  rows={4}
                  className="mt-1"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsQuestionDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => handleQuestionAnswer(selectedQuestion.id, responseText)}
                  disabled={!responseText.trim()}
                >
                  {selectedQuestion.answer ? 'Update Answer' : 'Post Answer'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}