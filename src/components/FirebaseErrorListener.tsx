'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = errorEmitter.on('permission-error', (error) => {
      toast({
        variant: "destructive",
        title: "Permission Denied",
        description: `You don't have permission to ${error.context.operation} at ${error.context.path}.`,
      });
      // Throwing the error so it can be picked up by the development overlay
      if (process.env.NODE_ENV === 'development') {
         console.error('Firestore Security Rule Denial:', error.context);
      }
    });

    return () => unsubscribe();
  }, [toast]);

  return null;
}
