import React from 'react';

const Skeleton = ({ className = '', count = 1 }) => {
  const skeletons = Array.from({ length: count });

  return (
    <>
      {skeletons.map((_, index) => (
        <div
          key={index}
          className={`skeleton-loading rounded-lg ${className}`}
        />
      ))}
    </>
  );
};

export default Skeleton;
