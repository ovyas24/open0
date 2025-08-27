'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Image } from 'lucide-react'
import { Button } from './ui/Button'
import { cn } from '@/lib/utils'

interface ImageUploadProps {
  onImageSelect: (imageData: string) => void
  onImageRemove: () => void
  currentImage?: string
  className?: string
}

export function ImageUpload({ 
  onImageSelect, 
  onImageRemove, 
  currentImage, 
  className 
}: ImageUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        onImageSelect(result)
      }
      reader.readAsDataURL(file)
    }
  }, [onImageSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: false,
    maxSize: 10 * 1024 * 1024 // 10MB
  })

  if (currentImage) {
    return (
      <div className={cn('relative', className)}>
        <div className="relative group">
          <img 
            src={currentImage} 
            alt="Reference" 
            className="max-w-full max-h-48 rounded-lg border border-border object-cover"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={onImageRemove}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 bg-black/50 text-white hover:bg-black/70"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('', className)}>
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
          isDragActive 
            ? 'border-primary bg-primary/10' 
            : 'border-muted-foreground/25 hover:border-muted-foreground/50'
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-2">
          {isDragActive ? (
            <Upload className="h-8 w-8 text-primary" />
          ) : (
            <Image className="h-8 w-8 text-muted-foreground" />
          )}
          <div className="text-sm text-muted-foreground">
            {isDragActive ? (
              <p>Drop the image here...</p>
            ) : (
              <div>
                <p className="font-medium">Click or drag to upload reference image</p>
                <p className="text-xs mt-1">PNG, JPG, GIF up to 10MB</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}