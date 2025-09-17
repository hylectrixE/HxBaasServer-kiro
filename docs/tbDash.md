To display a ThingsBoard dashboard within an iframe using its ID without making it public, you need to ensure the user accessing the iframe is authenticated and authorized to view the dashboard. This is achieved by passing an authentication token (JWT) to the iframe. 
Here's how to achieve this: Obtain a User's JWT Token. 
When a user logs into your application, you should obtain their JWT token from ThingsBoard. This token is typically returned upon successful authentication. Construct the Iframe URL. 
The URL for the iframe will include the ThingsBoard instance URL, the dashboard ID, and the JWT token as a query parameter. The format will be: 
    http://{YOUR_THINGSBOARD_URL}/dashboard/{DASHBOARD_ID}?jwt={JWT_TOKEN}

Replace {YOUR_THINGSBOARD_URL} with the actual URL of your ThingsBoard instance, {DASHBOARD_ID} with the ID of the dashboard you want to display, and {JWT_TOKEN} with the JWT token obtained in step 1. Embed the Iframe. 
Embed this URL in an iframe within your web application: 
    <iframe src="http://{YOUR_THINGSBOARD_URL}/dashboard/{DASHBOARD_ID}?jwt={JWT_TOKEN}" 
            width="100%" 
            height="600px" 
            frameborder="0">
    </iframe>

Adjust the width and height attributes as needed for your layout. 
Important Considerations: 

• Security: Ensure the JWT token is handled securely and not exposed unnecessarily. 
• Token Expiration: ThingsBoard JWT tokens have an expiration time. You will need a mechanism to refresh the token or re-authenticate the user when the token expires to maintain access to the dashboard within the iframe. 
• Permissions: The user whose JWT token is used must have the necessary permissions in ThingsBoard to view the specific dashboard and its associated data. 
• ThingsBoard Version: This method is generally applicable across ThingsBoard versions, but specific implementation details might vary slightly. Refer to the official ThingsBoard documentation for your specific version if you encounter issues. 

AI responses may include mistakes.

