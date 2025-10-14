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
import { updateProduct } from '@/lib/data';
import { useAuth } from '@/context/auth-context';
import Image from 'next/image';
import type { Product } from '@/lib/types';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Make image optional for updates
const formSchema = z.object({
  name: z.string().min(3, 'Product name must be at least 3 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  price: z.coerce.number().positive('Price must be a positive number.'),
  category: z.string({ required_error: 'Please select a category.' }),
  image: z
    .any()
    .optional()
    .refine((files) => !files || files?.length === 0 || files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine(
        (files) => !files || files?.length === 0 || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
        ".jpg, .jpeg, .png and .webp files are accepted."
    ),
});

type EditProductFormProps = {
  categories: string[];
  product: Product;
};

export default function EditProductForm({ categories, product }: EditProductFormProps) {
  const [isPending, startTransition] = useTransition();
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useAuth();
  const [preview, setPreview] = useState<string | null>(product.imageId);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: product.name || '',
      description: product.description || '',
      price: product.price || 0,
      category: product.category || '',
    },
  });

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
    } else {
        setPreview(product.imageId);
    }
  }, [imageFile, product.imageId]);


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
            description: "You must be logged in to update a product.",
        });
        return;
    }

    startTransition(async () => {
      try {
        await updateProduct(product.id, values, user);
        toast({
          title: 'Product Updated!',
          description: `${values.name} has been successfully updated.`,
        });
        router.push('/dashboard');
        router.refresh(); // To reflect changes in the dashboard
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Failed to update product",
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
              <FormDescription>Leave blank to keep the current image. Max 5MB. Accepted formats: JPG, PNG, WebP.</FormDescription>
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
          Save Changes
        </Button>
      </form>
    </Form>
  );
}
