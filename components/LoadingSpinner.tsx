import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-10">
       <style>
        {`
          @keyframes whisk-animation {
            0%, 100% { transform: rotate(15deg); }
            50% { transform: rotate(-15deg); }
          }
          .whisk-icon {
            animation: whisk-animation 0.5s ease-in-out infinite;
            transform-origin: bottom center;
          }
        `}
      </style>
      <div className="whisk-icon w-20 h-20 text-[#D95D00]">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 18L12 22L16 18" />
            <path d="M12 3V22" />
            <path d="M10 3C8.34315 3 7 4.34315 7 6C7 7.65685 8.34315 9 10 9" />
            <path d="M14 3C15.6569 3 17 4.34315 17 6C17 7.65685 15.6569 9 14 9" />
            <path d="M7 6C7 9 12 13 12 13C12 13 17 9 17 6" />
        </svg>
      </div>
      {message && <p className="mt-4 text-lg text-[#4A6B3F] font-semibold font-['Poppins']">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;