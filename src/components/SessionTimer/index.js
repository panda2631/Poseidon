'use client';

import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import SessionRenewalModal from '@/components/SessionRenewalModal';
import tenant from '@/tenants';

export default function SessionTimer() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [hasTokenExpired, setTokenExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const expiryTime = parseInt(localStorage.getItem('tokenExpiry'), 10);
      if (!expiryTime) {
        setTimeLeft(null);
        if (!hasTokenExpired) {
          setTokenExpired(true);
          setModalOpen(false);
          Swal.fire({
            icon: 'warning',
            title: 'Sesión expirada',
            text: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
            confirmButtonText: 'Aceptar'
          }).then(() => { router.replace(tenant.routes.login); });
        }
        return;
      }

      const now = Date.now();
      const difference = expiryTime - now;
      if (difference > 0) {
        setTimeLeft(difference);
        if (difference <= 10 * 60 * 1000 && !isModalOpen && !hasTokenExpired) setModalOpen(true);
      } else if (!hasTokenExpired) {
        setTokenExpired(true);
        setModalOpen(false);
        Swal.fire({
          icon: 'warning',
          title: 'Sesión expirada',
          text: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
          confirmButtonText: 'Aceptar'
        }).then(() => { router.replace(tenant.routes.login); });
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [isModalOpen, hasTokenExpired]);

  const handleRenewSession = () => {
    const newExpiryTime = Date.now() + (tenant.auth?.sessionDurationMinutes || 60) * 60 * 1000;
    localStorage.setItem('tokenExpiry', String(newExpiryTime));
    setModalOpen(false);
    setTokenExpired(false);
  };

  const formatTime = (milliseconds) => {
    if (milliseconds <= 0) return '00:00';
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  return (
    <span>
      {timeLeft !== null ? (<>Tiempo de sesión restante: <strong>{formatTime(timeLeft)}</strong></>) : 'Sesión expirada'}
      <SessionRenewalModal open={isModalOpen} onRenew={handleRenewSession} time={timeLeft} onClose={() => setModalOpen(false)} />
    </span>
  );
}
