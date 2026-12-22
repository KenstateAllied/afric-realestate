"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

const ImagePreviews = ({ images }: ImagePreviewsProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const activeImageIndex = images.length
    ? currentImageIndex % images.length
    : 0;

  const handlePrev = () => {
    if (images.length < 2) return;
    setCurrentImageIndex(
      activeImageIndex === 0 ? images.length - 1 : activeImageIndex - 1
    );
  };

  const handleNext = () => {
    if (images.length < 2) return;
    setCurrentImageIndex((activeImageIndex + 1) % images.length);
  };

  return (
    <div className="relative h-[450px] w-full">
      {images.map((image, index) => (
        <div
          key={image}
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            index === activeImageIndex ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={failedImages.includes(image) ? "/placeholder.jpg" : image}
            alt={`Property Image ${index + 1}`}
            fill
            priority={index === 0}
            className="object-cover cursor-pointer transition-transform duration-500 ease-in-out"
            onError={() =>
              setFailedImages((failed) =>
                failed.includes(image) ? failed : [...failed, image]
              )
            }
          />
        </div>
      ))}
      {images.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-primary-700 bg-opacity-50 p-2 rounded-full focus:outline-none focus:ring focus:ring-secondary-300"
            aria-label="Previous image"
          >
            <ChevronLeft className="text-white" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-primary-700 bg-opacity-50 p-2 rounded-full focus:outline-none focus:ring focus:ring-secondary-300"
            aria-label="Next image"
          >
            <ChevronRight className="text-white" />
          </button>
        </>
      )}
    </div>
  );
};

export default ImagePreviews;
