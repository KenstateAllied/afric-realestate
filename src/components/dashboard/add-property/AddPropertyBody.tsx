"use client"
import { useState, ChangeEvent } from "react"
import DashboardHeaderTwo from "@/layouts/headers/dashboard/DashboardHeaderTwo"
import Overview from "./Overview"
import ListingDetails from "./ListingDetails"
import Link from "next/link"
import SelectAmenities from "./SelectAmenities"
import AddressAndLocation from "../profile/AddressAndLocation"

const AddPropertyBody = () => {
   const [files, setFiles] = useState<{ file: File; preview: string }[]>([])

   const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(e.target.files ?? []).map(file => ({
         file,
         preview: URL.createObjectURL(file),
      }))
      setFiles(prev => [...prev, ...picked])
      e.target.value = "" // lets you pick the same file again
   }

   const removeFile = (index: number) => {
      URL.revokeObjectURL(files[index].preview)
      setFiles(prev => prev.filter((_, i) => i !== index))
   }

   return (
      <div className="dashboard-body">
         <div className="position-relative">
            <DashboardHeaderTwo title="Add New Property" />
            <h2 className="main-title d-block d-lg-none">Add New Property</h2>
            <Overview />
            <ListingDetails />

            <div className="bg-white card-box border-20 mt-40">
               <h4 className="dash-title-three">Photo & Video Attachment</h4>
               <div className="dash-input-wrapper mb-20">
                  <label htmlFor="">File Attachment*</label>

                  {files.map((item, i) => (
                     <div key={item.preview} className="attached-file d-flex align-items-center justify-content-between mb-15">
                        <span className="d-flex align-items-center">
                           {item.file.type.startsWith("image/") && (
                              <img src={item.preview} alt="" width={50} height={50} className="me-3" style={{ objectFit: "cover" }} />
                           )}
                           {item.file.name}
                        </span>
                        <button type="button" onClick={() => removeFile(i)} className="remove-btn border-0 bg-transparent" aria-label="Remove file">
                           <i className="bi bi-x"></i>
                        </button>
                     </div>
                  ))}
               </div>
               <div className="dash-btn-one d-inline-block position-relative me-3">
                  <i className="bi bi-plus"></i>
                  Upload File
                  <input type="file" id="uploadCV" name="uploadCV" multiple accept=".jpg,.jpeg,.png,.mp4" onChange={handleFiles} />
               </div>
               <small>Upload file .jpg, .png, .mp4</small>
            </div>
            <SelectAmenities />
            <AddressAndLocation />

            <div className="button-group d-inline-flex align-items-center mt-30">
               <Link href="#" className="dash-btn-two tran3s me-3">Submit Property</Link>
               <Link href="#" className="dash-cancel-btn tran3s">Cancel</Link>
            </div>
         </div>
      </div>
   )
}

export default AddPropertyBody