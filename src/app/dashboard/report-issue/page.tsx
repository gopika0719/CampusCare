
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
import { useFormStatus } from "react-dom";
import { reportIssueAction } from "./actions";
import { useEffect, useRef, useState, useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { useUser } from "@/firebase";

const initialState = {
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? "Submitting..." : "Submit Complaint"}</Button>;
}

export default function ReportIssuePage() {
  const { user } = useUser();
  const [state, formAction] = useActionState(reportIssueAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (state.message) {
      if(state.message.startsWith("Error:")) {
        toast({
          title: "Error",
          description: state.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: state.message,
        });
        formRef.current?.reset();
        setPhotoPreview(null);
      }
    }
  }, [state, toast]);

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
          Describe the problem and upload a photo. Our AI will classify and
          route it to the correct department.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction} className="space-y-6">
          <input type="hidden" name="userId" value={user?.uid || ''} />
          <div className="space-y-2">
            <Label htmlFor="photo">Upload Photo</Label>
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
            {photoPreview && <input type="hidden" name="photoDataUri" value={photoPreview} />}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="e.g., The street light outside the main library is flickering."
              rows={5}
              required
            />
            {state?.fields?.description && <p className="text-sm text-destructive">{state.fields.description}</p>}
          </div>

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
