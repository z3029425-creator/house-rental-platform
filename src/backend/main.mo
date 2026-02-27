import Int "mo:core/Int";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile type for frontend integration
  public type UserProfile = {
    id : Nat;
    fullName : Text;
    email : Text;
    phone : Text;
    role : UserRole;
    createdAt : Int;
  };

  public type UserRole = { #tenant; #owner; #admin };

  public type PropertyType = {
    #apartment;
    #house;
    #villa;
    #studio;
    #commercial;
  };

  public type PropertyStatus = { #for_rent; #for_sale };

  public type Property = {
    id : Nat;
    title : Text;
    description : Text;
    price : Float;
    location : Text;
    city : Text;
    propertyType : PropertyType;
    status : PropertyStatus;
    bedrooms : Nat;
    bathrooms : Nat;
    area : Float;
    yearBuilt : Nat;
    amenities : [Text];
    images : [Text];
    ownerId : Nat;
    isFeatured : Bool;
    createdAt : Int;
  };

  public type BookingStatus = { #pending; #confirmed; #cancelled };

  public type Booking = {
    id : Nat;
    propertyId : Nat;
    userId : Nat;
    checkIn : Text;
    checkOut : Text;
    message : Text;
    status : BookingStatus;
    createdAt : Int;
  };

  public type DashboardStats = {
    totalProperties : Nat;
    totalBookings : Nat;
    totalUsers : Nat;
    totalRevenue : Float;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let usersByEmail = Map.empty<Text, Principal>();
  let properties = Map.empty<Nat, Property>();
  let bookings = Map.empty<Nat, Booking>();
  let userIdToPrincipal = Map.empty<Nat, Principal>();
  let principalToUserId = Map.empty<Principal, Nat>();

  var nextUserId : Nat = 1;
  var nextPropertyId : Nat = 1;
  var nextBookingId : Nat = 1;
  var initialized : Bool = false;

  // Helper function to get user ID from principal
  private func getUserId(principal : Principal) : ?Nat {
    principalToUserId.get(principal);
  };

  // Helper function to get principal from user ID
  private func getPrincipalFromUserId(userId : Nat) : ?Principal {
    userIdToPrincipal.get(userId);
  };

  // Initialize with seed data
  public shared ({ caller }) func initializeSystem(adminToken : Text, userProvidedToken : Text) : async () {
    if (initialized) {
      Runtime.trap("System already initialized");
    };

    // Initialize access control with the caller as first admin
    AccessControl.initialize(accessControlState, caller, adminToken, userProvidedToken);

    // Create admin user profile
    let adminProfile : UserProfile = {
      id = nextUserId;
      fullName = "Admin User";
      email = "admin@houserental.com";
      phone = "+1234567890";
      role = #admin;
      createdAt = Time.now();
    };
    userProfiles.add(caller, adminProfile);
    usersByEmail.add(adminProfile.email, caller);
    principalToUserId.add(caller, nextUserId);
    userIdToPrincipal.add(nextUserId, caller);
    nextUserId += 1;

    // Seed 10 sample properties
    let sampleProperties : [Property] = [
      {
        id = 1;
        title = "Luxury Downtown Apartment";
        description = "Modern 2-bedroom apartment in the heart of downtown with stunning city views";
        price = 2500.0;
        location = "123 Main Street";
        city = "New York";
        propertyType = #apartment;
        status = #for_rent;
        bedrooms = 2;
        bathrooms = 2;
        area = 1200.0;
        yearBuilt = 2020;
        amenities = ["Pool", "Gym", "Parking", "Concierge"];
        images = ["https://picsum.photos/800/600?random=1", "https://picsum.photos/800/600?random=2"];
        ownerId = 1;
        isFeatured = true;
        createdAt = Time.now();
      },
      {
        id = 2;
        title = "Cozy Studio Near University";
        description = "Perfect for students, close to campus with all amenities";
        price = 1200.0;
        location = "456 College Ave";
        city = "Boston";
        propertyType = #studio;
        status = #for_rent;
        bedrooms = 0;
        bathrooms = 1;
        area = 500.0;
        yearBuilt = 2018;
        amenities = ["WiFi", "Laundry", "Furnished"];
        images = ["https://picsum.photos/800/600?random=3"];
        ownerId = 1;
        isFeatured = false;
        createdAt = Time.now();
      },
      {
        id = 3;
        title = "Spacious Family House";
        description = "Beautiful 4-bedroom house with large backyard, perfect for families";
        price = 3500.0;
        location = "789 Oak Street";
        city = "Los Angeles";
        propertyType = #house;
        status = #for_rent;
        bedrooms = 4;
        bathrooms = 3;
        area = 2500.0;
        yearBuilt = 2015;
        amenities = ["Garden", "Garage", "Fireplace", "Central AC"];
        images = ["https://picsum.photos/800/600?random=4", "https://picsum.photos/800/600?random=5"];
        ownerId = 1;
        isFeatured = true;
        createdAt = Time.now();
      },
      {
        id = 4;
        title = "Beachfront Villa";
        description = "Stunning oceanfront villa with private beach access";
        price = 8500.0;
        location = "101 Beach Road";
        city = "Miami";
        propertyType = #villa;
        status = #for_sale;
        bedrooms = 5;
        bathrooms = 4;
        area = 4000.0;
        yearBuilt = 2019;
        amenities = ["Pool", "Beach Access", "Smart Home", "Wine Cellar"];
        images = ["https://picsum.photos/800/600?random=6", "https://picsum.photos/800/600?random=7"];
        ownerId = 1;
        isFeatured = true;
        createdAt = Time.now();
      },
      {
        id = 5;
        title = "Modern Commercial Space";
        description = "Prime retail location in busy shopping district";
        price = 5000.0;
        location = "202 Commerce Blvd";
        city = "Chicago";
        propertyType = #commercial;
        status = #for_rent;
        bedrooms = 0;
        bathrooms = 2;
        area = 1800.0;
        yearBuilt = 2021;
        amenities = ["Parking", "Loading Dock", "Security System"];
        images = ["https://picsum.photos/800/600?random=8"];
        ownerId = 1;
        isFeatured = false;
        createdAt = Time.now();
      },
      {
        id = 6;
        title = "Charming Suburban House";
        description = "Quiet neighborhood, great schools, family-friendly";
        price = 2800.0;
        location = "303 Maple Drive";
        city = "Seattle";
        propertyType = #house;
        status = #for_rent;
        bedrooms = 3;
        bathrooms = 2;
        area = 1800.0;
        yearBuilt = 2010;
        amenities = ["Garage", "Backyard", "Deck"];
        images = ["https://picsum.photos/800/600?random=9"];
        ownerId = 1;
        isFeatured = false;
        createdAt = Time.now();
      },
      {
        id = 7;
        title = "Penthouse with City Views";
        description = "Luxury penthouse on top floor with panoramic views";
        price = 6500.0;
        location = "404 Skyline Tower";
        city = "San Francisco";
        propertyType = #apartment;
        status = #for_rent;
        bedrooms = 3;
        bathrooms = 3;
        area = 2200.0;
        yearBuilt = 2022;
        amenities = ["Rooftop Access", "Gym", "Concierge", "Valet"];
        images = ["https://picsum.photos/800/600?random=10", "https://picsum.photos/800/600?random=11"];
        ownerId = 1;
        isFeatured = true;
        createdAt = Time.now();
      },
      {
        id = 8;
        title = "Affordable Studio Downtown";
        description = "Budget-friendly option in central location";
        price = 950.0;
        location = "505 Budget Lane";
        city = "Austin";
        propertyType = #studio;
        status = #for_rent;
        bedrooms = 0;
        bathrooms = 1;
        area = 400.0;
        yearBuilt = 2016;
        amenities = ["WiFi", "Laundry"];
        images = ["https://picsum.photos/800/600?random=12"];
        ownerId = 1;
        isFeatured = false;
        createdAt = Time.now();
      },
      {
        id = 9;
        title = "Mountain View Villa";
        description = "Secluded villa with breathtaking mountain views";
        price = 7200.0;
        location = "606 Mountain Peak";
        city = "Denver";
        propertyType = #villa;
        status = #for_sale;
        bedrooms = 4;
        bathrooms = 3;
        area = 3500.0;
        yearBuilt = 2017;
        amenities = ["Hot Tub", "Fireplace", "Mountain Views", "Ski Storage"];
        images = ["https://picsum.photos/800/600?random=13", "https://picsum.photos/800/600?random=14"];
        ownerId = 1;
        isFeatured = true;
        createdAt = Time.now();
      },
      {
        id = 10;
        title = "Urban Loft Apartment";
        description = "Industrial-style loft in trendy neighborhood";
        price = 2200.0;
        location = "707 Industrial Way";
        city = "Portland";
        propertyType = #apartment;
        status = #for_rent;
        bedrooms = 1;
        bathrooms = 1;
        area = 900.0;
        yearBuilt = 2014;
        amenities = ["Exposed Brick", "High Ceilings", "Bike Storage"];
        images = ["https://picsum.photos/800/600?random=15"];
        ownerId = 1;
        isFeatured = false;
        createdAt = Time.now();
      },
    ];

    for (property in sampleProperties.vals()) {
      properties.add(property.id, property);
      nextPropertyId += 1;
    };

    initialized := true;
  };

  // User Profile Management (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // User Operations
  public shared ({ caller }) func register(fullName : Text, email : Text, phone : Text, role : UserRole) : async UserProfile {
    // Check if email already exists
    switch (usersByEmail.get(email)) {
      case (?_) { Runtime.trap("Email already registered") };
      case null {};
    };

    // Assign role in access control system
    let accessRole = switch (role) {
      case (#admin) { #admin };
      case (#owner) { #user };
      case (#tenant) { #user };
    };
    AccessControl.assignRole(accessControlState, caller, caller, accessRole);

    let newUser : UserProfile = {
      id = nextUserId;
      fullName = fullName;
      email = email;
      phone = phone;
      role = role;
      createdAt = Time.now();
    };

    userProfiles.add(caller, newUser);
    usersByEmail.add(email, caller);
    principalToUserId.add(caller, nextUserId);
    userIdToPrincipal.add(nextUserId, caller);
    nextUserId += 1;

    newUser;
  };

  public query ({ caller }) func login(email : Text) : async ?UserProfile {
    switch (usersByEmail.get(email)) {
      case null { null };
      case (?principal) {
        if (principal != caller) {
          Runtime.trap("Unauthorized: Email does not match caller");
        };
        userProfiles.get(principal);
      };
    };
  };

  public query ({ caller }) func getMe() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    Array.fromIter(userProfiles.values());
  };

  // Property Operations
  public shared ({ caller }) func createProperty(
    title : Text,
    description : Text,
    price : Float,
    location : Text,
    city : Text,
    propertyType : PropertyType,
    status : PropertyStatus,
    bedrooms : Nat,
    bathrooms : Nat,
    area : Float,
    yearBuilt : Nat,
    amenities : [Text],
    images : [Text],
    isFeatured : Bool,
  ) : async Property {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create properties");
    };

    let userId = switch (getUserId(caller)) {
      case null { Runtime.trap("User not found") };
      case (?id) { id };
    };

    let newProperty : Property = {
      id = nextPropertyId;
      title = title;
      description = description;
      price = price;
      location = location;
      city = city;
      propertyType = propertyType;
      status = status;
      bedrooms = bedrooms;
      bathrooms = bathrooms;
      area = area;
      yearBuilt = yearBuilt;
      amenities = amenities;
      images = images;
      ownerId = userId;
      isFeatured = isFeatured;
      createdAt = Time.now();
    };

    properties.add(nextPropertyId, newProperty);
    nextPropertyId += 1;

    newProperty;
  };

  public shared ({ caller }) func updateProperty(
    id : Nat,
    title : Text,
    description : Text,
    price : Float,
    location : Text,
    city : Text,
    propertyType : PropertyType,
    status : PropertyStatus,
    bedrooms : Nat,
    bathrooms : Nat,
    area : Float,
    yearBuilt : Nat,
    amenities : [Text],
    images : [Text],
    isFeatured : Bool,
  ) : async Property {
    let property = switch (properties.get(id)) {
      case null { Runtime.trap("Property not found") };
      case (?p) { p };
    };

    let userId = switch (getUserId(caller)) {
      case null { Runtime.trap("User not found") };
      case (?id) { id };
    };

    // Check authorization: must be owner or admin
    if (property.ownerId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only property owner or admin can update");
    };

    let updatedProperty : Property = {
      id = id;
      title = title;
      description = description;
      price = price;
      location = location;
      city = city;
      propertyType = propertyType;
      status = status;
      bedrooms = bedrooms;
      bathrooms = bathrooms;
      area = area;
      yearBuilt = yearBuilt;
      amenities = amenities;
      images = images;
      ownerId = property.ownerId;
      isFeatured = isFeatured;
      createdAt = property.createdAt;
    };

    properties.add(id, updatedProperty);
    updatedProperty;
  };

  public shared ({ caller }) func deleteProperty(id : Nat) : async () {
    let property = switch (properties.get(id)) {
      case null { Runtime.trap("Property not found") };
      case (?p) { p };
    };

    let userId = switch (getUserId(caller)) {
      case null { Runtime.trap("User not found") };
      case (?id) { id };
    };

    // Check authorization: must be owner or admin
    if (property.ownerId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only property owner or admin can delete");
    };

    properties.remove(id);
  };

  public query ({ caller }) func getProperty(id : Nat) : async ?Property {
    properties.get(id);
  };

  public query ({ caller }) func getAllProperties() : async [Property] {
    Array.fromIter(properties.values());
  };

  public query ({ caller }) func getFeaturedProperties() : async [Property] {
    Array.fromIter(properties.values()).filter<Property>(
      func(p : Property) : Bool { p.isFeatured },
    );
  };

  // Booking Operations
  public shared ({ caller }) func createBooking(
    propertyId : Nat,
    checkIn : Text,
    checkOut : Text,
    message : Text,
  ) : async Booking {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    // Verify property exists
    switch (properties.get(propertyId)) {
      case null { Runtime.trap("Property not found") };
      case (?_) {};
    };

    let userId = switch (getUserId(caller)) {
      case null { Runtime.trap("User not found") };
      case (?id) { id };
    };

    let newBooking : Booking = {
      id = nextBookingId;
      propertyId = propertyId;
      userId = userId;
      checkIn = checkIn;
      checkOut = checkOut;
      message = message;
      status = #pending;
      createdAt = Time.now();
    };

    bookings.add(nextBookingId, newBooking);
    nextBookingId += 1;

    newBooking;
  };

  public shared ({ caller }) func updateBookingStatus(id : Nat, status : BookingStatus) : async Booking {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update booking status");
    };

    let booking = switch (bookings.get(id)) {
      case null { Runtime.trap("Booking not found") };
      case (?b) { b };
    };

    let updatedBooking : Booking = {
      id = booking.id;
      propertyId = booking.propertyId;
      userId = booking.userId;
      checkIn = booking.checkIn;
      checkOut = booking.checkOut;
      message = booking.message;
      status = status;
      createdAt = booking.createdAt;
    };

    bookings.add(id, updatedBooking);
    updatedBooking;
  };

  public query ({ caller }) func getAllBookings() : async [Booking] {
    let userId = switch (getUserId(caller)) {
      case null { Runtime.trap("User not found") };
      case (?id) { id };
    };

    // Admin gets all bookings, users get only their own
    if (AccessControl.isAdmin(accessControlState, caller)) {
      Array.fromIter(bookings.values());
    } else if (AccessControl.hasPermission(accessControlState, caller, #user)) {
      Array.fromIter(bookings.values()).filter<Booking>(
        func(b : Booking) : Bool { b.userId == userId },
      );
    } else {
      Runtime.trap("Unauthorized: Must be logged in");
    };
  };

  public query ({ caller }) func getBookingsByProperty(propertyId : Nat) : async [Booking] {
    // Verify property exists
    let property = switch (properties.get(propertyId)) {
      case null { Runtime.trap("Property not found") };
      case (?p) { p };
    };

    let userId = switch (getUserId(caller)) {
      case null { Runtime.trap("User not found") };
      case (?id) { id };
    };

    // Only property owner or admin can view property bookings
    if (property.ownerId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only property owner or admin can view bookings");
    };

    Array.fromIter(bookings.values()).filter<Booking>(
      func(b : Booking) : Bool { b.propertyId == propertyId },
    );
  };

  // Dashboard Stats (Admin only)
  public query ({ caller }) func getDashboardStats() : async DashboardStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view dashboard stats");
    };

    let totalProperties = properties.size();
    let totalBookings = bookings.size();
    let totalUsers = userProfiles.size();

    // Calculate total revenue from confirmed bookings
    var totalRevenue : Float = 0.0;
    for (booking in bookings.values()) {
      if (booking.status == #confirmed) {
        switch (properties.get(booking.propertyId)) {
          case (?property) {
            totalRevenue += property.price;
          };
          case null {};
        };
      };
    };

    {
      totalProperties = totalProperties;
      totalBookings = totalBookings;
      totalUsers = totalUsers;
      totalRevenue = totalRevenue;
    };
  };
};
