
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useRef, useState, FormEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { useUser, useFirestore } from "@/firebase";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input as CatInput } from "@/components/ui/input";
import { collection, addDoc, serverTimestamp, runTransaction, doc, getDoc } from "firebase/firestore";

export default function ReportIssuePage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [description, setDescription] = useState("");

  const defaultCategories = ["Hostel", "IT", "Maintenance", "Cleaning"];

  useEffect(() => {
    setMounted(true);
  }, []);
  
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !firestore) {
        toast({ title: "Error", description: "You must be logged in to submit a complaint.", variant: "destructive" });
        return;
    }
    if (!description) {
        toast({ title: "Error", description: "Description is required.", variant: "destructive" });
        return;
    }

    setIsSubmitting(true);
    
    const finalCategory = category === 'Other' ? customCategory : category;

    try {
      await runTransaction(firestore, async (transaction) => {
        const counterRef = doc(firestore, 'counters', 'complaints');
        const counterSnap = await transaction.get(counterRef);

        let newCount = 1;
        if (counterSnap.exists()) {
          newCount = counterSnap.data().count + 1;
        } else {
          // If counter doesn't exist, we'll create it.
          // Note: Security rules should allow creation of this doc.
           transaction.set(counterRef, { count: 0 }); // Initialize
        }
        
        const currentYear = new Date().getFullYear();
        const complaintNo = `CMP-${currentYear}-${String(newCount).padStart(4, '0')}`;

        const complaintRef = doc(collection(firestore, "complaints"));
        transaction.set(complaintRef, {
            userId: user.uid,
            userEmail: user.email,
            complaintNo: complaintNo,
            category: finalCategory,
            description,
            status: "Submitted",
            createdAt: serverTimestamp(),
            ...(photoPreview && { imageURL: photoPreview })
        });

        transaction.update(counterRef, { count: newCount });
      });

      toast({ title: "Success", description: "Your complaint has been submitted."});
      formRef.current?.reset();
      setDescription("");
      setPhotoPreview(null);
      setCategory("");
      setCustomCategory("");
    } catch (error: any) {
        console.error("Transaction failed: ", error);
        toast({ title: "Error submitting complaint", description: error.message, variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const removePhoto = () => {
      setPhotoPreview(null);
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
  }
  
  if (!mounted) {
    return null;
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Report a New Issue</CardTitle>
        <CardDescription>
          Describe the problem and upload a photo if possible.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="photo">Upload Photo (Optional)</Label>
            <Input id="photo" name="photo" type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} className="hidden" />
            <Card 
                className="border-2 border-dashed bg-muted hover:bg-muted/50 cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
            >
              <CardContent className="p-6">
                {photoPreview ? (
                    <div className="relative group">
                        <Image src={photoPreview} alt="Preview" width={400} height={400} className="rounded-md mx-auto max-h-64 object-contain" />
                        <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); removePhoto();}}>
                            <X className="h-4 w-4"/>
                        </Button>
                    </div>
                ) : (
                    <div className="text-center">
                        <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">Click to upload an image</p>
                        <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                    </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select onValueChange={setCategory} value={category} required>
                <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                    {defaultCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                            {cat}
                        </SelectItem>
                    ))}
                    <SelectItem value="Other">Other (Please specify)</SelectItem>
                </SelectContent>
            </Select>
            {category === "Other" && (
                <CatInput 
                    name="customCategory"
                    placeholder="Enter custom category"
                    className="mt-2"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    required
                />
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="e.g., The street light outside the main library is flickering."
              rows={5}
              required
              minLength={10}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Submitting..." : "Submit Complaint"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
