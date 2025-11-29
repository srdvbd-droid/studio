
'use client';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, getFirestore } from 'firebase/firestore';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/lib/types';
import { useEffect, useState } from 'react';
import { updateUserProfile } from '@/lib/user-actions';
import { Loader } from '@/components/loader';
import { Separator } from '@/components/ui/separator';
import { 
  RecaptchaVerifier, 
  PhoneAuthProvider, 
  PhoneMultiFactorGenerator,
  multiFactor,
  updatePhoneNumber,
} from 'firebase/auth';

const profileSchema = z.object({
  displayName: z.string().optional(),
  email: z.string().email(),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [isEnrollingMfa, setIsEnrollingMfa] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: '',
      email: '',
      phoneNumber: '',
      address: '',
    },
  });

  useEffect(() => {
    if (userProfile) {
      form.reset({
        displayName: userProfile.displayName || '',
        email: userProfile.email || '',
        phoneNumber: userProfile.phoneNumber || user?.phoneNumber || '',
        address: userProfile.address || '',
      });
    } else if (user) {
        form.reset({
            email: user.email || '',
            // Ensure optional fields default to ''
            displayName: '', 
            phoneNumber: user.phoneNumber || '',
            address: '',
        })
    }
  }, [userProfile, user, form]);

  const onSubmit = async (values: ProfileFormValues) => {
    if (!user) return;
    try {
      await updateUserProfile(user.uid, values);
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message,
      });
    }
  };
  
  const handleSendVerificationCode = async () => {
    if (!user || !form.getValues('phoneNumber')) {
        toast({ variant: 'destructive', title: 'Phone number required', description: 'Please save a phone number first.'});
        return;
    };

    setIsEnrollingMfa(true);
    try {
        // @ts-ignore
        if (!window.recaptchaVerifier) {
            // @ts-ignore
            window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                'size': 'invisible',
                'callback': (response: any) => {
                  // reCAPTCHA solved, allow signInWithPhoneNumber.
                }
            });
        }
        
        const phoneProvider = new PhoneAuthProvider(auth);
        const verId = await phoneProvider.verifyPhoneNumber(
            {
                phoneNumber: form.getValues('phoneNumber')!,
                session: await user.getIdToken(true),
            },
            // @ts-ignore
            window.recaptchaVerifier
        );
        setVerificationId(verId);
        toast({ title: 'Verification Code Sent', description: 'A code has been sent to your phone.'});
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'MFA Setup Error', description: error.message });
        setIsEnrollingMfa(false);
    }
  };

  const handleVerifyCodeAndEnroll = async () => {
    if (!user || !verificationId || !form.getValues('phoneNumber')) return;
    try {
        const cred = PhoneAuthProvider.credential(verificationId, verificationCode);
        const multiFactorAssertion = PhoneMultiFactorGenerator.assertion(cred);
        await multiFactor(user).enroll(multiFactorAssertion, userProfile?.displayName || user.email || undefined);
        
        // This is not officially part of the client SDK to update the top-level user phone number
        // but can be attempted. Security rules should protect this.
        await updateUserProfile(user.uid, { phoneNumber: form.getValues('phoneNumber') });

        toast({ title: 'MFA Enabled', description: 'Multi-factor authentication has been enabled.' });
        setVerificationId(null);
        setVerificationCode('');
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Verification Failed', description: error.message });
    } finally {
        setIsEnrollingMfa(false);
    }
  };

  const handleDisenroll = async () => {
    if (!user) return;
    const mfaUser = multiFactor(user);
    if(mfaUser.enrolledFactors.length > 0) {
      const mfaInfo = mfaUser.enrolledFactors[0];
      if (mfaInfo) {
        try {
          await mfaUser.unenroll(mfaInfo);
          toast({ title: 'MFA Disabled', description: 'Multi-factor authentication has been disabled.' });
        } catch (error: any) {
          toast({ variant: 'destructive', title: 'Could not disable MFA', description: error.message });
        }
      }
    }
  };

  if (isUserLoading || isProfileLoading) {
    return <Loader />;
  }

  const isMfaEnabled = user && multiFactor(user).enrolledFactors.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div id="recaptcha-container"></div>
      <PageHeader title="My Profile" />
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>
            Update your personal details here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="displayName"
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
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Email" {...field} disabled />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Phone Number (e.g. +8801...)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Separator />

      <Card>
          <CardHeader>
              <CardTitle>Multi-Factor Authentication (MFA)</CardTitle>
              <CardDescription>
                  Add an extra layer of security to your account.
              </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
              {isMfaEnabled ? (
                  <div className='flex items-center justify-between'>
                      <p className='text-green-600 font-medium'>MFA is enabled on your account.</p>
                      <Button variant="destructive" onClick={handleDisenroll}>Disable MFA</Button>
                  </div>
              ) : (
                <>
                  {!verificationId ? (
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                          <p className="text-muted-foreground flex-1">
                              MFA is currently disabled. Enable it to secure your account with your phone number.
                          </p>
                          <Button onClick={handleSendVerificationCode} disabled={isEnrollingMfa || !form.getValues('phoneNumber')}>
                              {isEnrollingMfa ? 'Sending Code...' : 'Enable MFA'}
                          </Button>
                      </div>
                  ) : (
                      <div className="flex flex-col sm:flex-row items-end gap-4">
                          <div className='flex-1 w-full'>
                            <Label htmlFor="verificationCode">Verification Code</Label>
                            <Input
                                id="verificationCode"
                                type="text"
                                placeholder="Enter 6-digit code"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                            />
                          </div>
                          <Button onClick={handleVerifyCodeAndEnroll} disabled={!verificationCode}>
                              Verify and Enroll
                          </Button>
                      </div>
                  )}
                </>
              )}
          </CardContent>
      </Card>
    </div>
  );
}
