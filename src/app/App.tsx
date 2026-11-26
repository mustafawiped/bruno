import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { RouterProvider } from 'react-router/dom';
import { useSession } from '../stores/session';
import { router } from './router';

export function App() {
  const init = useSession((s) => s.init);
  useEffect(() => {
    void init();
  }, [init]);

  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  );
}
