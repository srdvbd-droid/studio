
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  RecaptchaVerifier,
  PhoneAuthProvider,
  PhoneMultiFactorGenerator,
  getMultiFactorResolver,
  MultiFactorResolver,
  MultiFactorError,
  AuthError
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { doc, getFirestore, setDoc } from 'firebase/firestore';

const ADMIN_EMAIL = 'admin@maatelecom.com';
const ADMIN_PASSWORD = 'Admin12345!';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mfaResolver, setMfaResolver] = useState<MultiFactorResolver | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationId, setVerificationId] = useState('');

  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = getFirestore(auth.app);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Special handling for legacy admin login
      if (email === '01774777100' && password === '01774777100S') {
        const user = userCredential.user;
        const userDocRef = doc(firestore, 'users', user.uid);
        await setDoc(userDocRef, {
            id: user.uid,
            displayName: 'Maa Telecom Admin',
            email: ADMIN_EMAIL,
            role: 'admin'
        }, { merge: true });
      }

      router.push('/');

    } catch (error) {
      const authError = error as AuthError;
      if (authError.code === 'auth/multi-factor-required') {
        const resolver = getMultiFactorResolver(auth, authError);
        setMfaResolver(resolver);
        
        const phoneInfo = resolver.hints.find(
          (info) => info.factorId === PhoneMultiFactorGenerator.FACTOR_ID
        );
        
        if (!phoneInfo) {
          toast({ variant: 'destructive', title: 'MFA Error', description: 'No phone number found for MFA.' });
          setIsLoading(false);
          return;
        }

        try {
          const phoneAuthProvider = new PhoneAuthProvider(auth);
          // @ts-ignore
          window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            'size': 'invisible',
          });

          const newVerificationId = await phoneAuthProvider.verifyPhoneNumber({
            multiFactorHint: phoneInfo,
            session: resolver.session,
          }, window.recaptchaVerifier);

          setVerificationId(newVerificationId);
          toast({ title: 'Verification Code Sent', description: 'Please check your phone for a verification code.' });

        } catch (sendError) {
          toast({ variant: 'destructive', title: 'MFA Error', description: `Could not send verification code.` });
          console.error(sendError);
        }
      } else if (authError.code === 'auth/user-not-found' && email === '01774777100' && password === '01774777100S') {
        // Create admin user if it doesn't exist
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
          const user = userCredential.user;
          await updateProfile(user, { displayName: 'Maa Telecom Admin' });
          
          const userDocRef = doc(firestore, 'users', user.uid);
          await setDoc(userDocRef, {
              id: user.uid,
              displayName: 'Maa Telecom Admin',
              email: ADMIN_EMAIL,
              role: 'admin'
          });

          router.push('/');
        } catch (creationError: any) {
          toast({
            variant: 'destructive',
            title: 'Admin Creation Error',
            description: creationError.message,
          });
        }
      } else {
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: authError.message,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaResolver) return;

    setIsLoading(true);
    try {
      const cred = PhoneAuthProvider.credential(verificationId, verificationCode);
      const multiFactorAssertion = PhoneMultiFactorGenerator.assertion(cred);
      await mfaResolver.resolveSignIn(multiFactorAssertion);
      router.push('/');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'MFA Verification Failed',
        description: 'The verification code is incorrect.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (mfaResolver) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Card className="w-full max-w-sm">
          <form onSubmit={handleMfaSignIn}>
            <CardHeader>
              <CardTitle className="text-2xl">Verify Your Identity</CardTitle>
              <CardDescription>
                A verification code has been sent to your phone.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="verificationCode">Verification Code</Label>
                <Input
                  id="verificationCode"
                  type="text"
                  placeholder="Enter 6-digit code"
                  required
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Verifying...' : 'Verify & Sign In'}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    );
  }


  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
       <div id="recaptcha-container"></div>
      <Card className="w-full max-w-sm">
        <form onSubmit={handleLogin}>
          <CardHeader>
            <CardTitle className="text-2xl">Login</CardTitle>
            <CardDescription>
              Enter your email or phone number below to login to your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email or Phone</Label>
              <Input
                id="email"
                type="text"
                placeholder="Email or Phone"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
             <div className="text-sm text-center text-muted-foreground">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="underline font-medium text-primary">
                    Sign up
                </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
