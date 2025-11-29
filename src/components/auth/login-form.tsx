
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
  AuthError,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { doc, getFirestore, setDoc } from 'firebase/firestore';
import { CardContent, CardFooter } from '../ui/card';
import { Separator } from '../ui/separator';

const ADMIN_EMAIL = 'admin@maatelecom.com';
const ADMIN_PASSWORD = 'Admin12345!';

export function LoginForm() {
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

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;

        // Create or update user profile in Firestore
        const userDocRef = doc(firestore, 'users', user.uid);
        await setDoc(userDocRef, {
            id: user.uid,
            displayName: user.displayName,
            email: user.email,
            role: 'salesman'
        }, { merge: true });
        
        router.push('/');
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Google Sign-In Failed',
            description: error.message,
        });
    } finally {
        setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // Special handling for legacy admin login
      if (email === '01774777100' && password === '01774777100S') {
        const user = userCredential.user;
        const userDocRef = doc(firestore, 'users', user.uid);
        await setDoc(
          userDocRef,
          {
            id: user.uid,
            displayName: 'Maa Telecom Admin',
            email: ADMIN_EMAIL,
            role: 'admin',
          },
          { merge: true }
        );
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
          toast({
            variant: 'destructive',
            title: 'MFA Error',
            description: 'No phone number found for MFA.',
          });
          setIsLoading(false);
          return;
        }

        try {
          const phoneAuthProvider = new PhoneAuthProvider(auth);
          // @ts-ignore
          if (!window.recaptchaVerifier) {
            // @ts-ignore
            window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
              size: 'invisible',
            });
          }


          const newVerificationId = await phoneAuthProvider.verifyPhoneNumber(
            {
              multiFactorHint: phoneInfo,
              session: resolver.session,
            },
            // @ts-ignore
            window.recaptchaVerifier
          );

          setVerificationId(newVerificationId);
          toast({
            title: 'Verification Code Sent',
            description: 'Please check your phone for a verification code.',
          });
        } catch (sendError) {
          toast({
            variant: 'destructive',
            title: 'MFA Error',
            description: `Could not send verification code.`,
          });
          console.error(sendError);
        }
      } else if (
        authError.code === 'auth/user-not-found' &&
        email === '01774777100' &&
        password === '01774777100S'
      ) {
        // Create admin user if it doesn't exist
        try {
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            ADMIN_EMAIL,
            ADMIN_PASSWORD
          );
          const user = userCredential.user;
          await updateProfile(user, { displayName: 'Maa Telecom Admin' });

          const userDocRef = doc(firestore, 'users', user.uid);
          await setDoc(userDocRef, {
            id: user.uid,
            displayName: 'Maa Telecom Admin',
            email: ADMIN_EMAIL,
            role: 'admin',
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
  };

  if (mfaResolver) {
    return (
      <form onSubmit={handleMfaSignIn}>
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
    );
  }

  return (
    <>
    <div id="recaptcha-container" />
    <form onSubmit={handleLogin}>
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
      <CardFooter className="flex-col gap-4">
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Signing In...' : 'Sign In'}
        </Button>
        <div className="relative w-full">
            <Separator />
            <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-card px-2 text-sm text-muted-foreground">OR</span>
        </div>
        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} type="button" disabled={isLoading}>
            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 381.5 512 244 512 111.8 512 0 400.2 0 264.1S111.8 16 244 16c68.2 0 129 28.5 171.9 74.5L346.1 171.2c-29.7-28.2-69.2-45.9-112.1-45.9-89.4 0-161.4 72.1-161.4 161.4s72 161.4 161.4 161.4c97.1 0 144.1-65.7 149.2-99.7H244V261.8h244z"></path></svg>
            Sign in with Google
        </Button>
      </CardFooter>
    </form>
    </>
  );
}
