# Department image upload for Srishti Hospital

The admin form submits one request per save. Please add multipart handlers to the existing department endpoints and keep the JSON handlers for clients that do not send a new file.

| Method and path | Request | Success |
| --- | --- | --- |
| POST /api/departments | multipart/form-data | 201 with the created department |
| PUT /api/departments/{id} | multipart/form-data | 200 with the updated department |
| GET /api/departments | Existing public endpoint | 200 with imageUrl on every department, including when activeOnly=false |
| GET /api/departments/{id} | Existing public endpoint | 200 with imageUrl |
| GET /api/uploads/departments/{filename} | Public, no bearer token | 200 with image bytes and the correct image Content-Type, or 404 |

The public URL may point to a CDN or object store instead of the suggested GET path. Return the full public HTTPS URL in imageUrl. No separate upload call is required.

## Create and update

Allow ADMIN and RECEPTION using the existing Authorization bearer token. Accept these multipart fields using Spring @RequestParam or @ModelAttribute.

| Field | Type | Requirement |
| --- | --- | --- |
| name | String | Required. Same department identifier as the existing JSON endpoint |
| description | String | Optional. Treat an empty string as no description |
| file | MultipartFile | One JPEG, PNG or WebP image, up to 5 MiB (5,242,880 bytes) |

The frontend sends multipart only when a new file is selected. Otherwise it sends the existing JSON body. Preserve the current image on edits without a new file. Do not require imageUrl in the multipart request.

Example response

```json
{
  "id": 7,
  "name": "UROLOGY",
  "description": "Urology services",
  "imageUrl": "https://api.srishtihospital.in/api/uploads/departments/50ee378c-8700-4a1a-837a-7eb681eaf18c.png",
  "active": true
}
```

## Storage and validation

- Validate permissions, department data and actual image contents. Reject empty, malformed or unsupported files. Do not trust the filename or declared MIME type alone.
- Keep the original background and existing transparency. No background removal, cropping or doctor photo processing.
- Use a generated unique filename and the existing department image URL field. Store files on persistent storage shared by all backend instances. Never return localhost, temporary links or local paths.
- Save the file and department together. On failure, discard the new file and leave the previous record and image intact. After a successful replacement or department deletion, clean up only unreferenced department files managed by this service.
- Accept 5 MiB files and allow multipart overhead at the proxy and Spring request level (at least 6 MiB). Allow the website and local development origin to send POST, PUT and OPTIONS with Authorization and Content-Type.
- Return a JSON message on errors, for example `{"message":"Choose a JPG, PNG or WebP image."}`. Use 400 for invalid input, 401/403 for authentication or access, 404 for a missing department, 409 for a duplicate, 413 for size, 415 for unsupported format and 5xx for storage errors.

## Acceptance checks

Create with an image, replace it, edit just the description and confirm the URL stays unchanged. Check that the list and detail endpoints agree, the image loads without authentication after redeployment, and a rejected file leaves the previous department unchanged.
