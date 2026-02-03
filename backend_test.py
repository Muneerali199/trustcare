#!/usr/bin/env python3
"""
TrustCare Backend API Testing Suite
Tests all backend endpoints for the home-care booking platform
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://trustcare.preview.emergentagent.com/api"
TEST_PHONE = "9876543210"
TEST_OTP = "1234"

class TrustCareAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.auth_token = None
        self.user_id = None
        self.test_caregiver_id = None
        self.test_booking_id = None
        self.results = []
        
    def log_result(self, test_name, success, message, response_data=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        
        self.results.append({
            "test": test_name,
            "success": success,
            "message": message,
            "response_data": response_data
        })
        
    def make_request(self, method, endpoint, data=None, headers=None):
        """Make HTTP request with error handling"""
        url = f"{self.base_url}{endpoint}"
        
        try:
            if method.upper() == "GET":
                response = requests.get(url, headers=headers, timeout=30)
            elif method.upper() == "POST":
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method.upper() == "PATCH":
                response = requests.patch(url, json=data, headers=headers, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")
                
            return response
            
        except requests.exceptions.RequestException as e:
            print(f"Request failed: {e}")
            return None
    
    def get_auth_headers(self):
        """Get authorization headers"""
        if not self.auth_token:
            return {}
        return {"Authorization": f"Bearer {self.auth_token}"}
    
    def test_send_otp(self):
        """Test POST /api/auth/send-otp"""
        print("\n=== Testing OTP Send ===")
        
        data = {"phone": TEST_PHONE}
        response = self.make_request("POST", "/auth/send-otp", data)
        
        if not response:
            self.log_result("Send OTP", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                result = response.json()
                if result.get("success") and result.get("otp") == TEST_OTP:
                    self.log_result("Send OTP", True, f"OTP sent successfully: {result.get('otp')}")
                    return True
                else:
                    self.log_result("Send OTP", False, f"Invalid response format: {result}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Send OTP", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Send OTP", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_verify_otp(self):
        """Test POST /api/auth/verify-otp"""
        print("\n=== Testing OTP Verification ===")
        
        data = {"phone": TEST_PHONE, "otp": TEST_OTP}
        response = self.make_request("POST", "/auth/verify-otp", data)
        
        if not response:
            self.log_result("Verify OTP", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                result = response.json()
                if result.get("access_token") and result.get("user"):
                    self.auth_token = result["access_token"]
                    self.user_id = result["user"]["id"]
                    self.log_result("Verify OTP", True, f"JWT token received, User ID: {self.user_id}")
                    return True
                else:
                    self.log_result("Verify OTP", False, f"Missing token or user in response: {result}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Verify OTP", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Verify OTP", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_get_me(self):
        """Test GET /api/auth/me"""
        print("\n=== Testing Get Current User ===")
        
        if not self.auth_token:
            self.log_result("Get Me", False, "No auth token available")
            return False
            
        response = self.make_request("GET", "/auth/me", headers=self.get_auth_headers())
        
        if not response:
            self.log_result("Get Me", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                user = response.json()
                if user.get("id") and user.get("phone") == TEST_PHONE:
                    self.log_result("Get Me", True, f"User info retrieved: {user['phone']}")
                    return True
                else:
                    self.log_result("Get Me", False, f"Invalid user data: {user}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Get Me", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Get Me", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_get_caregivers_childcare(self):
        """Test GET /api/caregivers?service=childcare"""
        print("\n=== Testing Get Childcare Caregivers ===")
        
        response = self.make_request("GET", "/caregivers?service=childcare")
        
        if not response:
            self.log_result("Get Childcare Caregivers", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                caregivers = response.json()
                if isinstance(caregivers, list) and len(caregivers) > 0:
                    # Store first caregiver ID for later tests
                    self.test_caregiver_id = caregivers[0]["id"]
                    childcare_count = len([c for c in caregivers if "childcare" in c.get("services", [])])
                    self.log_result("Get Childcare Caregivers", True, f"Found {childcare_count} childcare caregivers")
                    return True
                else:
                    self.log_result("Get Childcare Caregivers", False, f"No caregivers found or invalid format: {caregivers}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Get Childcare Caregivers", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Get Childcare Caregivers", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_get_caregivers_eldercare(self):
        """Test GET /api/caregivers?service=eldercare"""
        print("\n=== Testing Get Eldercare Caregivers ===")
        
        response = self.make_request("GET", "/caregivers?service=eldercare")
        
        if not response:
            self.log_result("Get Eldercare Caregivers", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                caregivers = response.json()
                if isinstance(caregivers, list) and len(caregivers) > 0:
                    eldercare_count = len([c for c in caregivers if "eldercare" in c.get("services", [])])
                    self.log_result("Get Eldercare Caregivers", True, f"Found {eldercare_count} eldercare caregivers")
                    return True
                else:
                    self.log_result("Get Eldercare Caregivers", False, f"No caregivers found or invalid format: {caregivers}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Get Eldercare Caregivers", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Get Eldercare Caregivers", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_get_caregiver_details(self):
        """Test GET /api/caregivers/{caregiver_id}"""
        print("\n=== Testing Get Caregiver Details ===")
        
        if not self.test_caregiver_id:
            self.log_result("Get Caregiver Details", False, "No caregiver ID available")
            return False
            
        response = self.make_request("GET", f"/caregivers/{self.test_caregiver_id}")
        
        if not response:
            self.log_result("Get Caregiver Details", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                caregiver = response.json()
                required_fields = ["id", "name", "experience", "rating", "services", "pricePerHour"]
                if all(field in caregiver for field in required_fields):
                    self.log_result("Get Caregiver Details", True, f"Caregiver details: {caregiver['name']}, Rating: {caregiver['rating']}")
                    return True
                else:
                    self.log_result("Get Caregiver Details", False, f"Missing required fields in caregiver data: {caregiver}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Get Caregiver Details", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Get Caregiver Details", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_get_cities(self):
        """Test GET /api/locations/cities"""
        print("\n=== Testing Get Cities ===")
        
        response = self.make_request("GET", "/locations/cities")
        
        if not response:
            self.log_result("Get Cities", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                cities = response.json()
                if isinstance(cities, list) and len(cities) > 0 and "Mumbai" in cities:
                    self.log_result("Get Cities", True, f"Found {len(cities)} cities including Mumbai")
                    return True
                else:
                    self.log_result("Get Cities", False, f"Invalid cities data: {cities}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Get Cities", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Get Cities", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_get_areas(self):
        """Test GET /api/locations/areas?city=Mumbai"""
        print("\n=== Testing Get Areas for Mumbai ===")
        
        response = self.make_request("GET", "/locations/areas?city=Mumbai")
        
        if not response:
            self.log_result("Get Areas", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                areas = response.json()
                if isinstance(areas, list) and len(areas) > 0:
                    self.log_result("Get Areas", True, f"Found {len(areas)} areas for Mumbai: {areas[:3]}...")
                    return True
                else:
                    self.log_result("Get Areas", False, f"Invalid areas data: {areas}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Get Areas", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Get Areas", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_create_booking(self):
        """Test POST /api/bookings"""
        print("\n=== Testing Create Booking ===")
        
        if not self.auth_token:
            self.log_result("Create Booking", False, "No auth token available")
            return False
            
        if not self.test_caregiver_id:
            self.log_result("Create Booking", False, "No caregiver ID available")
            return False
        
        # Create booking for tomorrow
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        
        booking_data = {
            "caregiverId": self.test_caregiver_id,
            "service": "childcare",
            "city": "Mumbai",
            "area": "Bandra",
            "date": tomorrow,
            "startTime": "09:00",
            "endTime": "13:00",
            "hours": 4,
            "totalPrice": 800
        }
        
        response = self.make_request("POST", "/bookings", booking_data, self.get_auth_headers())
        
        if not response:
            self.log_result("Create Booking", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                booking = response.json()
                if booking.get("id") and booking.get("status") == "confirmed":
                    self.test_booking_id = booking["id"]
                    self.log_result("Create Booking", True, f"Booking created: {booking['id']}, Status: {booking['status']}")
                    return True
                else:
                    self.log_result("Create Booking", False, f"Invalid booking response: {booking}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Create Booking", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Create Booking", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_get_bookings(self):
        """Test GET /api/bookings"""
        print("\n=== Testing Get User Bookings ===")
        
        if not self.auth_token:
            self.log_result("Get Bookings", False, "No auth token available")
            return False
            
        response = self.make_request("GET", "/bookings", headers=self.get_auth_headers())
        
        if not response:
            self.log_result("Get Bookings", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                bookings = response.json()
                if isinstance(bookings, list):
                    self.log_result("Get Bookings", True, f"Retrieved {len(bookings)} bookings")
                    return True
                else:
                    self.log_result("Get Bookings", False, f"Invalid bookings format: {bookings}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Get Bookings", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Get Bookings", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_get_booking_details(self):
        """Test GET /api/bookings/{booking_id}"""
        print("\n=== Testing Get Booking Details ===")
        
        if not self.auth_token:
            self.log_result("Get Booking Details", False, "No auth token available")
            return False
            
        if not self.test_booking_id:
            self.log_result("Get Booking Details", False, "No booking ID available")
            return False
            
        response = self.make_request("GET", f"/bookings/{self.test_booking_id}", headers=self.get_auth_headers())
        
        if not response:
            self.log_result("Get Booking Details", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                booking = response.json()
                if booking.get("id") == self.test_booking_id:
                    self.log_result("Get Booking Details", True, f"Booking details: {booking['service']}, Status: {booking['status']}")
                    return True
                else:
                    self.log_result("Get Booking Details", False, f"Invalid booking details: {booking}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Get Booking Details", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Get Booking Details", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_update_booking_status(self):
        """Test PATCH /api/bookings/{booking_id}/status"""
        print("\n=== Testing Update Booking Status ===")
        
        if not self.auth_token:
            self.log_result("Update Booking Status", False, "No auth token available")
            return False
            
        if not self.test_booking_id:
            self.log_result("Update Booking Status", False, "No booking ID available")
            return False
        
        # Test updating to in-progress
        data = {"status": "in-progress"}
        response = self.make_request("PATCH", f"/bookings/{self.test_booking_id}/status", data, self.get_auth_headers())
        
        if not response:
            self.log_result("Update Booking Status", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                result = response.json()
                if result.get("success"):
                    # Now update to completed for rating test
                    data = {"status": "completed"}
                    response2 = self.make_request("PATCH", f"/bookings/{self.test_booking_id}/status", data, self.get_auth_headers())
                    
                    if response2 and response2.status_code == 200:
                        self.log_result("Update Booking Status", True, "Status updated to in-progress and then completed")
                        return True
                    else:
                        self.log_result("Update Booking Status", False, "Failed to update to completed")
                        return False
                else:
                    self.log_result("Update Booking Status", False, f"Update failed: {result}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Update Booking Status", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Update Booking Status", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def test_add_rating(self):
        """Test POST /api/bookings/{booking_id}/rating"""
        print("\n=== Testing Add Rating ===")
        
        if not self.auth_token:
            self.log_result("Add Rating", False, "No auth token available")
            return False
            
        if not self.test_booking_id:
            self.log_result("Add Rating", False, "No booking ID available")
            return False
        
        rating_data = {
            "bookingId": self.test_booking_id,
            "stars": 5,
            "review": "Excellent service! Very professional and caring caregiver."
        }
        
        response = self.make_request("POST", f"/bookings/{self.test_booking_id}/rating", rating_data, self.get_auth_headers())
        
        if not response:
            self.log_result("Add Rating", False, "Request failed - no response")
            return False
            
        if response.status_code == 200:
            try:
                result = response.json()
                if result.get("success"):
                    self.log_result("Add Rating", True, f"Rating added: {rating_data['stars']} stars")
                    return True
                else:
                    self.log_result("Add Rating", False, f"Rating failed: {result}")
                    return False
            except json.JSONDecodeError:
                self.log_result("Add Rating", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Add Rating", False, f"HTTP {response.status_code}: {response.text}")
            return False
    
    def run_all_tests(self):
        """Run all API tests in sequence"""
        print(f"🚀 Starting TrustCare Backend API Tests")
        print(f"📍 Base URL: {self.base_url}")
        print(f"📱 Test Phone: {TEST_PHONE}")
        
        # Authentication Flow
        if not self.test_send_otp():
            return False
        if not self.test_verify_otp():
            return False
        if not self.test_get_me():
            return False
        
        # Caregiver Endpoints
        if not self.test_get_caregivers_childcare():
            return False
        if not self.test_get_caregivers_eldercare():
            return False
        if not self.test_get_caregiver_details():
            return False
        
        # Location Endpoints
        if not self.test_get_cities():
            return False
        if not self.test_get_areas():
            return False
        
        # Booking Flow
        if not self.test_create_booking():
            return False
        if not self.test_get_bookings():
            return False
        if not self.test_get_booking_details():
            return False
        if not self.test_update_booking_status():
            return False
        
        # Rating System
        if not self.test_add_rating():
            return False
        
        return True
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("📊 TEST SUMMARY")
        print("="*60)
        
        passed = sum(1 for r in self.results if r["success"])
        total = len(self.results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        if total - passed > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.results:
                if not result["success"]:
                    print(f"  • {result['test']}: {result['message']}")
        
        print("\n" + "="*60)

def main():
    """Main test execution"""
    tester = TrustCareAPITester()
    
    try:
        success = tester.run_all_tests()
        tester.print_summary()
        
        if success:
            print("🎉 All tests passed successfully!")
            return 0
        else:
            print("💥 Some tests failed!")
            return 1
            
    except KeyboardInterrupt:
        print("\n⚠️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n💥 Unexpected error: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())