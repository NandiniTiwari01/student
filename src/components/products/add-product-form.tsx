
'use client';

import { useState, useTransition, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, Sparkles } from 'lucide-react';
import { suggestCategory } from '@/ai/flows/smart-category-suggestion';
import { suggestDescription } from '@/ai/flows/suggest-description-flow';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { addProduct } from '@/lib/data';
import { useAuth } from '@/context/auth-context';
import Image from 'next/image';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const formSchema = z.object({
  name: z.string().min(3, 'Product name must be at least 3 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  price: z.coerce.number().positive('Price must be a positive number.'),
  category: z.string({ required_error: 'Please select a category.' }),
  whatsappNumber: z.string().regex(/^(?:\+91)?[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number.'),
  image: z
    .any()
    .refine((files) => files?.length == 1, "Image is required.")
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine(
      (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      ".jpg, .jpeg, .png and .webp files are accepted."
    ),
});

type AddProductFormProps = {
  categories: string[];
};

// Helper to convert file to data URI
const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};


export default function AddProductForm({ categories }: AddProductFormProps) {
  const [isPending, startTransition] = useTransition();
  const [isSuggestingCategory, setIsSuggestingCategory] = useState(false);
  const [isSuggestingDescription, setIsSuggestingDescription] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useAuth();
  const [preview, setPreview] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      whatsappNumber: '',
    },
  });

  // Set default whatsapp number when user loads
  useEffect(() => {
    if (user?.phone) {
        let phone = user.phone;
        if (!phone.startsWith('+91')) {
            phone = '+91' + phone;
        }
        form.setValue('whatsappNumber', phone);
    }
  }, [user, form]);

  const productName = form.watch('name');
  const productDescription = form.watch('description');
  const imageFile = form.watch('image');
  const productCategory = form.watch('category');

  useEffect(() => {
    if (imageFile && imageFile.length > 0) {
      const file = imageFile[0];
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreview(null);
  }, [imageFile]);


  const handleCategorySuggestion = useCallback(() => {
    if (productName.length > 3 && productDescription.length > 10) {
      setIsSuggestingCategory(true);
      startTransition(async () => {
        try {
          const result = await suggestCategory({
            productName,
            productDescription,
            availableCategories: categories,
          });
          setSuggestedCategory(result.suggestedCategory);
          // Automatically select the suggested category
          form.setValue('category', result.suggestedCategory, { shouldValidate: true });
        } catch (error) {
          console.error('Category suggestion failed:', error);
        } finally {
          setIsSuggestingCategory(false);
        }
      });
    }
  }, [productName, productDescription, categories, form]);

  const handleDescriptionSuggestion = useCallback(async () => {
    if (imageFile?.[0] && productCategory) {
        setIsSuggestingDescription(true);
        try {
            const dataUri = await fileToDataUri(imageFile[0]);
            const result = await suggestDescription({
                photoDataUri: dataUri,
                category: productCategory,
            });
            if (result.suggestedDescription) {
                form.setValue('description', result.suggestedDescription, { shouldValidate: true });
                toast({ title: "Description Suggested!", description: "AI has generated a description for you." });
            } else {
                toast({ title: "Suggestion Skipped", description: "AI does not generate descriptions for this category.", variant: 'destructive'});
            }
        } catch (error) {
            console.error('Description suggestion failed:', error);
            toast({ title: "Suggestion Failed", description: "Could not generate a description.", variant: 'destructive'});
        } finally {
            setIsSuggestingDescription(false);
        }
    }
  }, [imageFile, productCategory, form, toast]);


  useEffect(() => {
    const timer = setTimeout(() => {
        handleCategorySuggestion();
    }, 1000);
    return () => clearTimeout(timer);
  }, [handleCategorySuggestion]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Error",
            description: "You must be logged in to add a product.",
        });
        return;
    }
    
    let formattedWhatsappNumber = values.whatsappNumber;
    if (!formattedWhatsappNumber.startsWith('+91')) {
        formattedWhatsappNumber = '+91' + formattedWhatsappNumber.replace(/^\+?91/, '');
    }

    const submissionValues = {
        ...values,
        whatsappNumber: formattedWhatsappNumber,
    };

    startTransition(async () => {
      try {
        await addProduct(submissionValues, user);
        
        toast({
          title: 'Product Listed!',
          description: `${values.name} is now available for sale.`,
        });
        form.reset();
        setSuggestedCategory(null);
        setPreview(null);
        router.push('/dashboard');
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Failed to list product",
          description: error.message || "An unexpected error occurred.",
        });
      }
    });
  }

  const canSuggestDescription = productCategory && imageFile?.[0] && !['Textbooks', 'Other'].includes(productCategory);
  const suggestionDisabled = !canSuggestDescription || isSuggestingDescription;
  const showTooltip = !productCategory && imageFile?.[0];

  const suggestDescriptionButton = (
    <Button 
        type="button" 
        variant="outline" 
        size="sm" 
        onClick={handleDescriptionSuggestion}
        disabled={suggestionDisabled}
    >
        {isSuggestingDescription ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
            <Sparkles className="mr-2 h-4 w-4" />
        )}
        Suggest Description
    </Button>
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 'Introduction to Algorithms' Textbook" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Image</FormLabel>
              <FormControl>
                <Input type="file" accept="image/*" onChange={(e) => field.onChange(e.target.files)} />
              </FormControl>
              <FormDescription>Max 5MB. Accepted formats: JPG, PNG, WebP.</FormDescription>
              <FormMessage />
              {preview && (
                <div className="mt-4 relative w-full h-64 rounded-md overflow-hidden border">
                    <Image src={preview} alt="Product image preview" fill className="object-cover" />
                </div>
              )}
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
                <div className="flex items-center justify-between">
                    <FormLabel>Description</FormLabel>
                    <TooltipProvider>
                        <Tooltip open={showTooltip ? true : undefined} delayDuration={100}>
                            <TooltipTrigger asChild>
                                <span tabIndex={0}>
                                    {suggestDescriptionButton}
                                </span>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Please select a category first.</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
              <FormControl>
                <Textarea
                  placeholder="e.g., 'Used for one semester, in great condition with no markings.'"
                  className="resize-none"
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price (₹)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="2999.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="whatsappNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contact WhatsApp Number</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="+919876543210" {...field} />
              </FormControl>
              <FormDescription>
                Buyers will use this number to contact you. Use format: +91XXXXXXXXXX.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel className="flex items-center gap-2">
                Category
                {isSuggestingCategory && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
              </FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="grid grid-cols-2 gap-4"
                >
                  {categories.map((category) => (
                    <FormItem key={category} className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value={category} />
                      </FormControl>
                      <FormLabel
                        className={cn(
                          'font-normal transition-all duration-300',
                          suggestedCategory === category ? 'text-primary font-semibold scale-105' : 'text-muted-foreground'
                        )}
                      >
                        {category}
                        {suggestedCategory === category && field.value === category && (
                          <span className="text-xs text-primary/80 ml-1">(Suggested)</span>
                        )}
                      </FormLabel>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          List Product
        </Button>
      </form>
    </Form>
  );
}
