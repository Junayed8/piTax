'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, X, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface FileUploaderProps {
  onExtracted: (data: any) => void
  taxReturnId?: string
}

export function FileUploader({ onExtracted, taxReturnId }: FileUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const supabase = createClient()

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles])
    
    for (const file of acceptedFiles) {
      await processFile(file)
    }
  }, [])

  const processFile = async (file: File) => {
    setUploading(true)
    
    const formData = new FormData()
    formData.append('file', file)
    
    if (taxReturnId) {
      formData.append('taxReturnId', taxReturnId)
    }

    try {
      const response = await fetch('/api/extract-document', {
        method: 'POST',
        body: formData
      })
      
      const result = await response.json()
      
      if (result.success) {
        onExtracted(result.data)
        
        // Upload to Supabase Storage
        const { data, error } = await supabase.storage
          .from('documents')
          .upload(`${Date.now()}_${file.name}`, file)
        
        if (!error && taxReturnId) {
          await supabase.from('documents').insert({
            user_id: (await supabase.auth.getUser()).data.user?.id,
            tax_return_id: taxReturnId,
            file_name: file.name,
            file_url: data?.path,
            file_type: file.type,
            extracted_data: result.data
          })
        }
      }
    } catch (error) {
      console.error('Error processing file:', error)
    } finally {
      setUploading(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    }
  })

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-200
          ${isDragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }
        `}
      >
        <input {...getInputProps()} />
        <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
        {isDragActive ? (
          <p className="text-blue-500">Drop your files here...</p>
        ) : (
          <>
            <p className="text-gray-600">
              Drag & drop or click to upload
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Supported: PDF, Images, Excel files
            </p>
          </>
        )}
      </div>

      {files.length > 0 && (
        <div className="mt-6 space-y-2">
          <h3 className="font-semibold text-gray-700">Uploaded Files</h3>
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <File className="w-5 h-5 text-gray-500" />
                <span className="text-sm text-gray-700">{file.name}</span>
                <span className="text-xs text-gray-400">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
              {uploading && index === files.length - 1 ? (
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              ) : (
                <button
                  onClick={() => setFiles(prev => prev.filter((_, i) => i !== index))}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}