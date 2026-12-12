import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AccountVarificationForm from "./AccountVarificationForm";
import { Pencil, VerifiedIcon } from "lucide-react";
import {
  enableTwoStepAuthentication,
  updateUserProfile,
  verifyOtp,
} from "@/Redux/Auth/Action";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import api from "@/Api/api";

const Profile = () => {
  const { auth } = useSelector((store) => store);
  const dispatch = useDispatch();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    mobile: "",
    dateOfBirth: "",
    nationality: "",
    address: "",
    city: "",
    postcode: "",
    country: "",
    preferredCurrency: "USD",
  });

  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const syncProfileFormFromUser = () => {
    setProfileForm({
      fullName: auth.user?.fullName || "",
      mobile: auth.user?.mobile || "",
      dateOfBirth: auth.user?.dateOfBirth || "",
      nationality: auth.user?.nationality || "",
      address: auth.user?.address || "",
      city: auth.user?.city || "",
      postcode: auth.user?.postcode || "",
      country: auth.user?.country || "",
      preferredCurrency: auth.user?.preferredCurrency || "USD",
    });
  };

  useEffect(() => {
    syncProfileFormFromUser();
  }, [auth.user]);

  const handleProfileChange = (field, value) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updated = await dispatch(
      updateUserProfile({
        jwt: localStorage.getItem("jwt"),
        profileData: profileForm,
      })
    );
    if (updated) {
      setIsEditingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    syncProfileFormFromUser();
    setIsEditingProfile(false);
  };

  const handleEnableTwoStepVerification =(otp)=>{
    console.log("EnableTwoStepVerification",otp)
    dispatch(enableTwoStepAuthentication({jwt:localStorage.getItem("jwt"),otp}))
  }

  const handleVerifyOtp=(otp)=>{
    console.log("otp  - ",otp)
    dispatch(verifyOtp({jwt:localStorage.getItem("jwt"),otp}))
  }

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast({
        variant: "destructive",
        title: "Invalid Password",
        description: "New password must be at least 8 characters long.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Password Mismatch",
        description: "New password and confirm password do not match.",
      });
      return;
    }
    setPasswordLoading(true);
    try {
      await api.patch("/api/users/change-password", {
        currentPassword,
        newPassword,
      });
      toast({
        title: "Password Updated",
        description: "Your password has been changed successfully.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setChangePasswordOpen(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to Update Password",
        description:
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.message,
      });
    } finally {
      setPasswordLoading(false);
    }
  };
  return (
    <div className="flex flex-col items-center mb-5">
      <div className="pt-10 w-full lg:w-[60%]">
        <Card>
          <CardHeader className="pb-6 flex flex-row items-center justify-between">
            <CardTitle>Your Information</CardTitle>
            {!isEditingProfile && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  syncProfileFormFromUser();
                  setIsEditingProfile(true);
                }}
                className="gap-2"
              >
                <Pencil className="h-4 w-4" />
                Edit Profile
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-email">Email</Label>
                    <Input
                      id="profile-email"
                      value={auth.user?.email || ""}
                      disabled
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-fullname">Full Name</Label>
                    <Input
                      id="profile-fullname"
                      value={profileForm.fullName}
                      onChange={(e) => handleProfileChange("fullName", e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-mobile">Mobile</Label>
                    <Input
                      id="profile-mobile"
                      value={profileForm.mobile}
                      onChange={(e) => handleProfileChange("mobile", e.target.value)}
                      placeholder="+91 9876543210"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-dob">Date of Birth</Label>
                    <Input
                      id="profile-dob"
                      type="date"
                      value={profileForm.dateOfBirth}
                      onChange={(e) => handleProfileChange("dateOfBirth", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-nationality">Nationality</Label>
                    <Input
                      id="profile-nationality"
                      value={profileForm.nationality}
                      onChange={(e) => handleProfileChange("nationality", e.target.value)}
                      placeholder="e.g. Indian"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-address">Address</Label>
                    <Input
                      id="profile-address"
                      value={profileForm.address}
                      onChange={(e) => handleProfileChange("address", e.target.value)}
                      placeholder="Street address"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-city">City</Label>
                    <Input
                      id="profile-city"
                      value={profileForm.city}
                      onChange={(e) => handleProfileChange("city", e.target.value)}
                      placeholder="City"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-postcode">Postcode</Label>
                    <Input
                      id="profile-postcode"
                      value={profileForm.postcode}
                      onChange={(e) => handleProfileChange("postcode", e.target.value)}
                      placeholder="Postal / ZIP code"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-country">Country</Label>
                    <Input
                      id="profile-country"
                      value={profileForm.country}
                      onChange={(e) => handleProfileChange("country", e.target.value)}
                      placeholder="Country"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Preferred Currency</Label>
                    <Select
                      value={profileForm.preferredCurrency}
                      onValueChange={(value) => handleProfileChange("preferredCurrency", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="INR">INR (₹)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancelEdit}
                    disabled={auth.loading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={auth.loading}>
                    {auth.loading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-5">
                  <div className="flex">
                    <p className="w-[10rem]">Email : </p>
                    <p className="text-gray-400">{auth.user?.email} </p>
                  </div>
                  <div className="flex">
                    <p className="w-[10rem]">Full Name : </p>
                    <p className="text-gray-400">{auth.user?.fullName || "-"} </p>
                  </div>
                  <div className="flex">
                    <p className="w-[10rem]">Mobile : </p>
                    <p className="text-gray-400">{auth.user?.mobile || "-"} </p>
                  </div>
                  <div className="flex">
                    <p className="w-[10rem]">Date Of Birth : </p>
                    <p className="text-gray-400">{auth.user?.dateOfBirth || "-"} </p>
                  </div>
                  <div className="flex">
                    <p className="w-[10rem]">Nationality : </p>
                    <p className="text-gray-400">{auth.user?.nationality || "-"} </p>
                  </div>
                </div>
                <div className="space-y-5">
                  <div className="flex">
                    <p className="w-[10rem]">Address : </p>
                    <p className="text-gray-400">{auth.user?.address || "-"} </p>
                  </div>
                  <div className="flex">
                    <p className="w-[10rem]">City : </p>
                    <p className="text-gray-400">{auth.user?.city || "-"} </p>
                  </div>
                  <div className="flex">
                    <p className="w-[10rem]">Postcode : </p>
                    <p className="text-gray-400">{auth.user?.postcode || "-"} </p>
                  </div>
                  <div className="flex">
                    <p className="w-[10rem]">Country : </p>
                    <p className="text-gray-400">{auth.user?.country || "-"} </p>
                  </div>
                  <div className="flex">
                    <p className="w-[10rem]">Preferred Currency : </p>
                    <p className="text-gray-400">{auth.user?.preferredCurrency || "USD"} </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        <div className="mt-6">
        <Card className="w-full">
            <CardHeader className="pb-7">
              <div className="flex items-center gap-3">
                <CardTitle>2 Step Verification</CardTitle>

                {auth.user.twoFactorAuth?.enabled ? (
                  <Badge className="space-x-2 text-white bg-green-600">
                    <VerifiedIcon /> <span>{"Enabled"}</span>
                  </Badge>
                ) : (
                  <Badge className="bg-orange-500">Disabled</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              
              <div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>Enabled Two Step Verification</Button>
                  </DialogTrigger>
                  <DialogContent className="">
                    <DialogHeader className="">
                      <DialogTitle className="px-10 pt-5 text-center">
                        verify your account
                      </DialogTitle>
                    </DialogHeader>
                    <AccountVarificationForm handleSubmit={handleEnableTwoStepVerification} />
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="lg:flex gap-5 mt-5">
          <Card className="w-full">
            <CardHeader className="pb-7">
              <CardTitle>Change Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 ">
              <div className="flex items-center">
                <p className="w-[8rem]">Email :</p>
                <p>{auth.user.email}</p>
              </div>
              {/* <div className="flex items-center">
                <p className="w-[8rem]">Mobile :</p>
                <p>+918987667899</p>
              </div> */}
              <div className="flex items-center">
                <p className="w-[8rem]">Password :</p>
                <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
                  <DialogTrigger asChild>
                    <Button variant="secondary">Change Password</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="text-center">
                        Change Password
                      </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="current-password">Current Password</Label>
                        <Input
                          id="current-password"
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Enter current password"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <Input
                          id="new-password"
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                        <Input
                          id="confirm-password"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter new password"
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={passwordLoading}
                      >
                        {passwordLoading ? "Updating..." : "Update Password"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
          {/* <Card className="w-full">
            <CardHeader>
              <CardTitle>Close Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 ">
              <div className="flex items-center">
                <p className="w-[8rem]">Customer Id :</p>
                <p>#53DKJ736</p>
              </div>
              <div className="flex items-center">
                <p className="w-[8rem]">Account :</p>
                <Button variant="secondary">Close Account</Button>
              </div>
            </CardContent>
          </Card> */}
          <Card className="w-full">
            <CardHeader className="pb-7">
              <div className="flex items-center gap-3">
                <CardTitle>Account Status</CardTitle>

                {auth.user.verified ? (
                  <Badge className="space-x-2 text-white bg-green-600">
                    <VerifiedIcon /> <span>verified</span>
                  </Badge>
                ) : (
                  <Badge className="bg-orange-500">pending</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center">
                <p className="w-[8rem]">Email :</p>
                <p>{auth.user.email}</p>
              </div>
              <div className="flex items-center">
                <p className="w-[8rem]">Mobile :</p>
                <p>{auth.user?.mobile || "-"}</p>
              </div>
              <div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>Verify Account</Button>
                  </DialogTrigger>
                  <DialogContent className="">
                    <DialogHeader className="">
                      <DialogTitle className="px-10 pt-5 text-center">
                        verify your account
                      </DialogTitle>
                    </DialogHeader>
                    <AccountVarificationForm handleSubmit={handleVerifyOtp}/>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
