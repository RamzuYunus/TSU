import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Package, ShoppingCart, Lock, DollarSign, MapPin, Calendar, User, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import type { CommodityListing, CommodityBid, EscrowTransaction } from "@shared/schema";
import Decimal from "decimal.js";

export default function CommodityExchange() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("marketplace");

  // Fetch all active listings
  const { data: listings = [], isLoading: listingsLoading } = useQuery<CommodityListing[]>({
    queryKey: ['/api/exchange/listings'],
    enabled: activeTab === 'marketplace',
  });

  // Fetch user's listings
  const { data: myListings = [] } = useQuery<CommodityListing[]>({
    queryKey: ['/api/exchange/listings/my-listings'],
    enabled: !!user && activeTab === 'my-listings',
  });

  // Fetch user's bids
  const { data: myBids = [] } = useQuery<CommodityBid[]>({
    queryKey: ['/api/exchange/bids/my-bids'],
    enabled: !!user && activeTab === 'my-bids',
  });

  // Fetch user's escrows
  const { data: myEscrows = [] } = useQuery<EscrowTransaction[]>({
    queryKey: ['/api/exchange/escrow/my-escrows'],
    enabled: !!user && activeTab === 'escrows',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => setLocation(user ? '/home' : '/')}
            className="mb-4 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            data-testid="button-back-to-home"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to {user ? 'Home' : 'Main Page'}
          </Button>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2" data-testid="heading-commodity-exchange">
            Commodity Exchange
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Buy and sell commodities using TSU with secure escrow protection
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="marketplace" data-testid="tab-marketplace">
              <Package className="w-4 h-4 mr-2" />
              Marketplace
            </TabsTrigger>
            <TabsTrigger value="my-listings" disabled={!user} data-testid="tab-my-listings">
              <ShoppingCart className="w-4 h-4 mr-2" />
              My Listings
            </TabsTrigger>
            <TabsTrigger value="my-bids" disabled={!user} data-testid="tab-my-bids">
              <DollarSign className="w-4 h-4 mr-2" />
              My Bids
            </TabsTrigger>
            <TabsTrigger value="escrows" disabled={!user} data-testid="tab-escrows">
              <Lock className="w-4 h-4 mr-2" />
              Escrows
            </TabsTrigger>
          </TabsList>

          <TabsContent value="marketplace" className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Active Listings</h2>
              {user && <CreateListingDialog />}
            </div>

            {listingsLoading ? (
              <div className="text-center py-12">Loading listings...</div>
            ) : listings.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-gray-500">
                  No active listings available
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.filter(l => l.status === 'active').map((listing) => (
                  <ListingCard key={listing.id} listing={listing} showBidButton={!!user} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="my-listings">
            <MyListingsTab listings={myListings} />
          </TabsContent>

          <TabsContent value="my-bids">
            <MyBidsTab bids={myBids} />
          </TabsContent>

          <TabsContent value="escrows">
            <EscrowsTab escrows={myEscrows} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ListingCard({ listing, showBidButton }: { listing: CommodityListing; showBidButton: boolean }) {
  return (
    <Card className="hover:shadow-lg transition-shadow" data-testid={`listing-card-${listing.id}`}>
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <CardTitle className="text-lg">{listing.title}</CardTitle>
          <Badge variant="secondary">{listing.category}</Badge>
        </div>
        <CardDescription className="line-clamp-2">{listing.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Price per {listing.unit}</span>
          <span className="font-semibold text-green-600">{listing.pricePerUnit} TSU</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Quantity</span>
          <span className="font-medium">{listing.quantity} {listing.unit}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin className="w-4 h-4" />
          <span>{listing.location}, {listing.country}</span>
        </div>
        {showBidButton && (
          <PlaceBidDialog listing={listing} />
        )}
      </CardContent>
    </Card>
  );
}

function CreateListingDialog() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'agricultural' as const,
    quantity: '',
    unit: '',
    pricePerUnit: '',
    location: '',
    country: 'south_africa' as const,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/exchange/listings', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exchange/listings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/exchange/listings/my-listings'] });
      toast({ title: "Listing created successfully!" });
      setOpen(false);
      setFormData({
        title: '',
        description: '',
        category: 'agricultural',
        quantity: '',
        unit: '',
        pricePerUnit: '',
        location: '',
        country: 'south_africa',
      });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to create listing",
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-create-listing">
          <Package className="w-4 h-4 mr-2" />
          Create Listing
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Commodity Listing</DialogTitle>
          <DialogDescription>List your commodity for sale using TSU</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              data-testid="input-listing-title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              data-testid="textarea-listing-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value: any) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger data-testid="select-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="agricultural">Agricultural</SelectItem>
                  <SelectItem value="minerals">Minerals</SelectItem>
                  <SelectItem value="energy">Energy</SelectItem>
                  <SelectItem value="metals">Metals</SelectItem>
                  <SelectItem value="livestock">Livestock</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="unit">Unit</Label>
              <Input
                id="unit"
                data-testid="input-unit"
                placeholder="kg, tons, liters, etc."
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                data-testid="input-quantity"
                type="number"
                step="0.0001"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="pricePerUnit">Price per Unit (TSU)</Label>
              <Input
                id="pricePerUnit"
                data-testid="input-price-per-unit"
                type="number"
                step="0.00000001"
                value={formData.pricePerUnit}
                onChange={(e) => setFormData({ ...formData, pricePerUnit: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                data-testid="input-location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="country">Country</Label>
              <Select
                value={formData.country}
                onValueChange={(value: any) => setFormData({ ...formData, country: value })}
              >
                <SelectTrigger data-testid="select-country">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="south_africa">South Africa</SelectItem>
                  <SelectItem value="nigeria">Nigeria</SelectItem>
                  <SelectItem value="kenya">Kenya</SelectItem>
                  <SelectItem value="ghana">Ghana</SelectItem>
                  <SelectItem value="egypt">Egypt</SelectItem>
                  <SelectItem value="brazil">Brazil</SelectItem>
                  <SelectItem value="russia">Russia</SelectItem>
                  <SelectItem value="india">India</SelectItem>
                  <SelectItem value="china">China</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit-listing">
            {createMutation.isPending ? 'Creating...' : 'Create Listing'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PlaceBidDialog({ listing }: { listing: CommodityListing }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState(listing.pricePerUnit);
  const [message, setMessage] = useState('');

  const bidAmount = quantity && pricePerUnit 
    ? new Decimal(quantity).times(new Decimal(pricePerUnit)).toString()
    : '0';

  const placeBidMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/exchange/bids', 'POST', data),
    onSuccess: () => {
      toast({ title: "Bid placed successfully!" });
      setOpen(false);
      setQuantity('');
      setMessage('');
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to place bid",
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.tsuBalance || new Decimal(user.tsuBalance).lessThan(new Decimal(bidAmount))) {
      toast({ 
        title: "Insufficient Balance", 
        description: "You don't have enough TSU to place this bid",
        variant: "destructive" 
      });
      return;
    }
    placeBidMutation.mutate({
      listingId: listing.id,
      quantity,
      pricePerUnit,
      message,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" data-testid={`button-bid-${listing.id}`}>
          Place Bid
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Place Bid on {listing.title}</DialogTitle>
          <DialogDescription>
            Available: {listing.quantity} {listing.unit} at {listing.pricePerUnit} TSU/{listing.unit}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="bid-quantity">Quantity ({listing.unit})</Label>
            <Input
              id="bid-quantity"
              data-testid="input-bid-quantity"
              type="number"
              step="0.0001"
              max={listing.quantity}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="bid-price">Your Price per Unit (TSU)</Label>
            <Input
              id="bid-price"
              data-testid="input-bid-price"
              type="number"
              step="0.00000001"
              value={pricePerUnit}
              onChange={(e) => setPricePerUnit(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="bid-message">Message to Seller (optional)</Label>
            <Textarea
              id="bid-message"
              data-testid="textarea-bid-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
            />
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total Bid Amount:</span>
              <span className="text-lg font-bold text-green-600">{bidAmount} TSU</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              This amount will be locked in escrow when the seller accepts your bid
            </p>
          </div>
          <Button type="submit" className="w-full" disabled={placeBidMutation.isPending} data-testid="button-submit-bid">
            {placeBidMutation.isPending ? 'Placing Bid...' : 'Place Bid'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function MyListingsTab({ listings }: { listings: CommodityListing[] }) {
  const { toast } = useToast();

  const { data: allBids = [] } = useQuery<CommodityBid[]>({
    queryKey: ['/api/exchange/bids/all'],
    queryFn: async () => {
      const bids: CommodityBid[] = [];
      for (const listing of listings) {
        const response = await fetch(`/api/exchange/listings/${listing.id}/bids`, {
          credentials: 'include',
        });
        if (response.ok) {
          const listingBids = await response.json();
          bids.push(...listingBids);
        }
      }
      return bids;
    },
    enabled: listings.length > 0,
  });

  const acceptBidMutation = useMutation({
    mutationFn: (bidId: string) => apiRequest(`/api/exchange/bids/${bidId}/accept`, 'POST'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exchange/listings/my-listings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/exchange/bids/all'] });
      toast({ title: "Bid accepted! Funds locked in escrow." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const rejectBidMutation = useMutation({
    mutationFn: (bidId: string) => apiRequest(`/api/exchange/bids/${bidId}/reject`, 'POST'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exchange/bids/all'] });
      toast({ title: "Bid rejected" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  return (
    <div className="space-y-6">
      {listings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            You haven't created any listings yet
          </CardContent>
        </Card>
      ) : (
        listings.map((listing) => {
          const listingBids = allBids.filter(b => b.listingId === listing.id);
          return (
            <Card key={listing.id} data-testid={`my-listing-${listing.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{listing.title}</CardTitle>
                    <CardDescription>{listing.description}</CardDescription>
                  </div>
                  <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>
                    {listing.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Price/Unit</p>
                    <p className="font-semibold">{listing.pricePerUnit} TSU</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Quantity</p>
                    <p className="font-semibold">{listing.quantity} {listing.unit}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-semibold">{listing.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Bids</p>
                    <p className="font-semibold">{listingBids.length}</p>
                  </div>
                </div>
                
                {listingBids.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <h4 className="font-semibold">Bids Received:</h4>
                    {listingBids.map((bid) => (
                      <div key={bid.id} className="border rounded-lg p-3 space-y-2" data-testid={`bid-${bid.id}`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">{bid.quantity} {listing.unit} at {bid.pricePerUnit} TSU/unit</p>
                            <p className="text-sm text-gray-500">Total: {bid.bidAmount} TSU</p>
                            {bid.message && <p className="text-sm text-gray-600 mt-1">"{bid.message}"</p>}
                          </div>
                          <Badge>{bid.status}</Badge>
                        </div>
                        {bid.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => acceptBidMutation.mutate(bid.id)}
                              disabled={acceptBidMutation.isPending}
                              data-testid={`button-accept-${bid.id}`}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => rejectBidMutation.mutate(bid.id)}
                              disabled={rejectBidMutation.isPending}
                              data-testid={`button-reject-${bid.id}`}
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}

function MyBidsTab({ bids }: { bids: CommodityBid[] }) {
  return (
    <div className="space-y-4">
      {bids.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            You haven't placed any bids yet
          </CardContent>
        </Card>
      ) : (
        bids.map((bid) => (
          <Card key={bid.id} data-testid={`my-bid-${bid.id}`}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div>
                    <p className="font-semibold">Listing ID: {bid.listingId}</p>
                    <p className="text-sm text-gray-500">
                      {bid.quantity} units at {bid.pricePerUnit} TSU/unit
                    </p>
                  </div>
                  <p className="text-lg font-bold text-green-600">
                    Total: {bid.bidAmount} TSU
                  </p>
                  {bid.message && (
                    <p className="text-sm text-gray-600 italic">"{bid.message}"</p>
                  )}
                </div>
                <Badge variant={bid.status === 'accepted' ? 'default' : bid.status === 'rejected' ? 'destructive' : 'secondary'}>
                  {bid.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

function EscrowsTab({ escrows }: { escrows: EscrowTransaction[] }) {
  const { user } = useAuth();
  const { toast } = useToast();

  const releaseMutation = useMutation({
    mutationFn: (escrowId: string) => apiRequest(`/api/exchange/escrow/${escrowId}/release`, 'POST'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exchange/escrow/my-escrows'] });
      toast({ title: "Escrow released successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const disputeMutation = useMutation({
    mutationFn: ({ escrowId, reason }: { escrowId: string; reason: string }) =>
      apiRequest(`/api/exchange/escrow/${escrowId}/dispute`, 'POST', { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exchange/escrow/my-escrows'] });
      toast({ title: "Dispute raised. Admin will review." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const [disputeReason, setDisputeReason] = useState('');
  const [disputingEscrow, setDisputingEscrow] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {escrows.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            No escrow transactions
          </CardContent>
        </Card>
      ) : (
        escrows.map((escrow) => {
          const isSeller = escrow.sellerId === user?.id;
          const isBuyer = escrow.buyerId === user?.id;
          
          return (
            <Card key={escrow.id} data-testid={`escrow-${escrow.id}`}>
              <CardContent className="pt-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Lock className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold text-lg">{escrow.amount} TSU</span>
                    </div>
                    <div className="text-sm text-gray-500 space-y-1">
                      <p>Role: {isSeller ? 'Seller' : 'Buyer'}</p>
                      <p>Status: <Badge>{escrow.status}</Badge></p>
                      <p>Created: {new Date(escrow.createdAt!).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                {escrow.status === 'locked' && (
                  <div className="space-y-2">
                    {isSeller && (
                      <Button
                        onClick={() => releaseMutation.mutate(escrow.id)}
                        disabled={releaseMutation.isPending}
                        className="w-full"
                        data-testid={`button-release-${escrow.id}`}
                      >
                        Release Escrow (Confirm Delivery)
                      </Button>
                    )}
                    {(isBuyer || isSeller) && (
                      <>
                        {disputingEscrow === escrow.id ? (
                          <div className="space-y-2">
                            <Textarea
                              placeholder="Explain the issue..."
                              value={disputeReason}
                              onChange={(e) => setDisputeReason(e.target.value)}
                              data-testid={`textarea-dispute-${escrow.id}`}
                            />
                            <div className="flex gap-2">
                              <Button
                                variant="destructive"
                                onClick={() => {
                                  disputeMutation.mutate({ escrowId: escrow.id, reason: disputeReason });
                                  setDisputingEscrow(null);
                                  setDisputeReason('');
                                }}
                                disabled={disputeMutation.isPending || !disputeReason}
                                data-testid={`button-submit-dispute-${escrow.id}`}
                              >
                                Submit Dispute
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setDisputingEscrow(null);
                                  setDisputeReason('');
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            onClick={() => setDisputingEscrow(escrow.id)}
                            className="w-full"
                            data-testid={`button-dispute-${escrow.id}`}
                          >
                            Raise Dispute
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                )}

                {escrow.status === 'disputed' && (
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                      Dispute in Progress - Admin Review Required
                    </p>
                    {escrow.disputeReason && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Reason: {escrow.disputeReason}
                      </p>
                    )}
                  </div>
                )}

                {escrow.status === 'released' && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-sm font-medium text-green-800 dark:text-green-200">
                      ✓ Escrow Released {escrow.releaseDate ? `on ${new Date(escrow.releaseDate).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                )}

                {escrow.status === 'refunded' && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                      ✓ Escrow Refunded {escrow.releaseDate ? `on ${new Date(escrow.releaseDate).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
