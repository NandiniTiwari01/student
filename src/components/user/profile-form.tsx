'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import { Loader2 } from 'lucide-react';
import type { User } from '@/lib/types';
import { AVATARS } from '@/lib/constants';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  college: z.string().min(3, 'College name is required.'),
  phone: z.string().regex(/^(?:\+91)?[6-9]\d{9}$/, 'Please enter a valid Indian phone number (10 digits).'),
  avatar: z.string().min(1, 'Please select an avatar.'),
});

interface ProfileFormProps {
  user: User;
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const { auth } = useAuth();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user.name || '',
      college: user.college || '',
      phone: user.phone || '',
      avatar: user.avatar || '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth?.id) {
        toast({ title: 'You must be logged in', variant: 'destructive' });
        return;
    }
    
    // Prepend +91 if not present
    let phone = values.phone;
    if (!phone.startsWith('+91')) {
      phone = '+91' + phone.replace(/^\+91/, '');
    }


    startTransition(async () => {
      const { error } = await supabase
        .from('profiles')
        .update({
            display_name: values.name,
            college: values.college,
            phone_number: phone,
            avatar: values.avatar,
        })
        .eq('id', auth.id);

      if (error) {
        toast({
            title: 'Update failed',
            description: error.message,
            variant: 'destructive',
        });
      } else {
        toast({
          title: 'Profile Updated',
          description: 'Your information has been saved successfully.',
        });
        // This will trigger a re-fetch in the AuthProvider
        router.refresh();
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="avatar"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Select Avatar</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="grid grid-cols-4 gap-4"
                >
                  {AVATARS.map((avatarConst) => {
                    const avatarImg = PlaceHolderImages.find(p => p.id === avatarConst.id);
                    return (
                      <FormItem key={avatarConst.id} className="flex justify-center">
                        <FormControl>
                          <RadioGroupItem value={avatarConst.id} className="sr-only" />
                        </FormControl>
                        <FormLabel className={cn(
                          "cursor-pointer rounded-full border-4 border-transparent ring-2 ring-transparent transition-all hover:ring-primary/50",
                          field.value === avatarConst.id && "ring-primary border-primary/20"
                        )}>
                          <div className="relative h-20 w-20 overflow-hidden rounded-full">
                            {avatarImg && <Image src={avatarImg.imageUrl} alt={avatarConst.name} fill className="object-cover" data-ai-hint={avatarImg.imageHint}/>}
                          </div>
                        </FormLabel>
                      </FormItem>
                    )
                  })}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Display Name</FormLabel>
              <FormControl>
                <Input placeholder="Your Name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="college"
          render={({ field }) => (
            <FormItem>
              <FormLabel>College Name</FormLabel>
              <FormControl>
                <Input placeholder="Your College/University" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>WhatsApp Phone Number</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="+919876543210" {...field} />
              </FormControl>
              <FormDescription>
                Buyers will use this to contact you via WhatsApp.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending} className="w-full" size="lg">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
      </form>
    </Form>
  );
}
