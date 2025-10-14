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
import { Loader2 } from 'lucide-react';
import { suggestCategory } from '@/ai/flows/smart-category-suggestion';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { addProduct } from '@/lib/data';
import { useAuth } from '@/context/auth-context';
import Image from 'next/image';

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

export default function AddProductForm({ categories }: AddProductFormProps) {
  const [isPending, startTransition] = useTransition();
  const [isSuggesting, setIsSuggesting] = useState(false);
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
      whatsappNumber: user?.phone || '',
    },
  });

  // Set default whatsapp number when user loads
  useEffect(() => {
    if (user?.phone) {
        form.setValue('whatsappNumber', user.phone.replace('+91', ''));
    }
  }, [user, form]);

  const productName = form.watch('name');
  const productDescription = form.watch('description');
  const imageFile = form.watch('image');

  useEffect(() => {
    if (imageFile && imageFile.length > 0) {
      const file = imageFile[0];
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);

      // free memory when ever this component is unmounted
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreview(null);
  }, [imageFile]);


  const handleSuggestion = useCallback(() => {
    if (productName.length > 3 && productDescription.length > 10) {
      setIsSuggesting(true);
      startTransition(async () => {
        try {
          const result = await suggestCategory({
            productName,
            productDescription,
            availableCategories: categories,
          });
          setSuggestedCategory(result.suggestedCategory);
        } catch (error) {
          console.error('Category suggestion failed:', error);
        } finally {
          setIsSuggesting(false);
        }
      });
    }
  }, [productName, productDescription, categories]);

  useEffect(() => {
    const timer = setTimeout(() => {
        handleSuggestion();
    }, 1000); // Debounce
    return () => clearTimeout(timer);
  }, [handleSuggestion]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Error",
            description: "You must be logged in to add a product.",
        });
        return;
    }

    startTransition(async () => {
      try {
        let formattedWhatsappNumber = values.whatsappNumber;
        if (!formattedWhatsappNumber.startsWith('+91')) {
            formattedWhatsappNumber = '+91' + formattedWhatsappNumber.replace(/^\+?91/, '');
        }

        const submissionData = {
            ...values,
            whatsappNumber: formattedWhatsappNumber,
        }

        await addProduct(submissionData, user);
        
        toast({
          title: 'Product Listed!',
          description: `${values.name} is now available for sale.`,
        });
        form.reset();
        setSuggestedCategory(null);
        setPreview(null);
        router.push('/dashboard');
        router.refresh();
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Failed to list product",
          description: error.message || "An unexpected error occurred.",
        });
      }
    });
  }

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
              <FormLabel>Description</FormLabel>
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
                <Input type="tel" placeholder="9876543210" {...field} />
              </FormControl>
              <FormDescription>
                No country code needed. Buyers will use this number to contact you.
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
                {isSuggesting && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
              </FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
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
                        {suggestedCategory === category && (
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
