import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface EmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (email: string) => void;
  previousData?: any;
}

export const EmailDialog = ({ open, onOpenChange, onSubmit, previousData }: EmailDialogProps) => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes("@")) {
      onSubmit(email);
      setEmail("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            {previousData ? "Update Your Data" : "Enter Your Email"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {previousData
              ? "You have previous data saved. Enter your email to update it."
              : "Enter your email to save your custom chart values."}
          </DialogDescription>
        </DialogHeader>
        {previousData && (
          <div className="p-4 bg-secondary rounded-lg border border-border">
            <p className="text-sm text-muted-foreground mb-2">Previous values:</p>
            <p className="text-sm text-foreground font-mono">
              {JSON.stringify(previousData, null, 2)}
            </p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-foreground">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-input border-border text-foreground"
              required
            />
          </div>
          <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            {previousData ? "Update Values" : "Save Values"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
