import React, { useState } from 'react';
import { uploadPhotoToDrive, appendReportToSheet } from '../lib/google-api';
import { MapPin, Camera, Loader2, Send, CheckCircle } from 'lucide-react';

export default function InspectionForm() {
  const [transformerNumber, setTransformerNumber] = useState('');
  const [result, setResult] = useState('Pass');
  const [location, setLocation] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(`${position.coords.latitude}, ${position.coords.longitude}`);
        },
        (err) => {
          console.error(err);
          alert('Unable to retrieve your location. Please ensure location permissions are granted.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transformerNumber || !result || !location || !photo) {
      setError('กรุณากรอกข้อมูลและแนบรูปภาพให้ครบถ้วน (Please fill in all fields and attach a photo)');
      return;
    }

    setIsSubmitting(true);
    setError('');
    
    try {
      const now = new Date();
      const dateTimeString = now.toLocaleString('th-TH');

      const photoUrl = await uploadPhotoToDrive(photo);
      
      await appendReportToSheet({
        transformerNumber,
        dateTime: dateTimeString,
        result,
        location,
        photoUrl
      });
      
      setIsSuccess(true);
      setTransformerNumber('');
      setResult('Pass');
      setLocation('');
      setPhoto(null);
      
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving the report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-8">
      <div className="bg-blue-600 p-6 text-white text-center">
        <h2 className="text-2xl font-bold">ระบบรายงานผลการตรวจสอบหม้อแปลงไฟฟ้า</h2>
        <p className="text-blue-100 mt-2 text-sm">Transformer Inspection Report System</p>
      </div>

      <div className="p-6">
        {isSuccess && (
          <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-lg flex items-center gap-3 border border-green-200">
            <CheckCircle className="w-5 h-5" />
            <p className="font-medium">บันทึกข้อมูลสำเร็จ (Report saved successfully)</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              หมายเลขหม้อแปลง (Transformer Number)
            </label>
            <input
              type="text"
              required
              value={transformerNumber}
              onChange={(e) => setTransformerNumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
              placeholder="e.g. TR-12345"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ผลการตรวจสอบ (Inspection Result)
            </label>
            <select
              value={result}
              onChange={(e) => setResult(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-white"
            >
              <option value="ปกติ (Pass)">ปกติ (Pass)</option>
              <option value="ผิดปกติ (Needs Attention)">ผิดปกติ (Needs Attention)</option>
              <option value="ชำรุด (Defective)">ชำรุด (Defective)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              พิกัดตำแหน่ง (Location Coordinates)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                placeholder="Latitude, Longitude"
              />
              <button
                type="button"
                onClick={getLocation}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 focus:ring-2 focus:ring-gray-300 transition-colors flex items-center gap-2"
              >
                <MapPin className="w-4 h-4" />
                <span className="hidden sm:inline">ดึงพิกัดปัจจุบัน</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              แนบรูปถ่ายหน้างานจริง (Site Photo)
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setPhoto(e.target.files[0]);
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="space-y-1 text-center">
                {photo ? (
                  <div className="flex flex-col items-center">
                    <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
                    <span className="text-sm text-gray-700 font-medium">{photo.name}</span>
                    <span className="text-xs text-gray-500 mt-1">คลิกเพื่อเปลี่ยนรูปภาพ (Click to change)</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Camera className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600 mt-4">
                      <span className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                        ถ่ายรูปหรือเลือกไฟล์ (Take a photo or choose a file)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-colors mt-6"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                กำลังบันทึกข้อมูล...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                บันทึกรายงาน (Submit Report)
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
