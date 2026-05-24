# Requirements Document – GeoControl

**Date:** April 2025

**Version:** V1 – Initial system description and requirements specification based on the GeoControl Swagger API and public documentation.

### Version History

| Version Number | Change Description                                                                                                                                                                     |
|----------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| V1             | First release – Includes informal description, business model, stakeholder analysis, context diagram, interfaces, and the initial drafts of the requirement document, estimation, and timesheet. |


# Contents
- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business model](#business-model)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)

  - [Use case 1, UC1 (Gateway Management)](#uc1-gateway-management)
    - [Scenario 1.1](#scenario-11-admin-or-operator-creates-a-new-gateway)
    - [Scenario 1.2](#scenario-12-admin-or-operator-updates-an-existing-gateway)
    - [Scenario 1.3](#scenario-13-admin-or-operator-deletes-a-gateway)
    - [Scenario 1.4](#scenario-14-user-retrieves-a-specific-or-all-gateways)
    - [Scenario 1.5](#scenario-15-unauthorized-access-missing-or-invalid-token)
    - [Scenario 1.6](#scenario-16-forbidden-access)
    - [Scenario 1.7](#scenario-17-gateway-not-found-retrieveupdatedelete)
    - [Scenario 1.8](#scenario-18-gateway-already-exists-on-create)
    - [Scenario 1.9](#scenario-19-server-error-during-gateway-operation)

  - [Use case 2, UC2 (Create Gateway)](#uc2-create-gateway)
    - [Scenario 2.1](#scenario-21-admin-creates-a-new-gateway)
    - [Scenario 2.2](#scenario-22-unauthorized-request-missing-or-invalid-token)
    - [Scenario 2.3](#scenario-23-forbidden-request-by-viewr-user)
    - [Scenario 2.4](#scenario-24-gateway-already-exists)
    - [Scenario 2.5](#scenario-25-invalid-input-missing-fields-or-malformed-request)
    - [Scenario 2.6](#scenario-26-internal-server-error)

  - [Use case 3, UC3 (Delete Gateway)](#uc3-delete-gateway)
    - [Scenario 3.1](#scenario-31-admin-or-operator-deletes-a-gateway)
    - [Scenario 3.2](#scenario-32-unauthorized-request-missing-or-invalid-token)
    - [Scenario 3.3](#scenario-33-forbidden-request-by-viewer-user)
    - [Scenario 3.4](#scenario-34-gateway-not-found)
    - [Scenario 3.5](#scenario-35-server-error-during-deletion)

  - [Use case 4, UC4 (Update Gateway)](#uc4-update-gateway)
    - [Scenario 4.1](#scenario-41-admin-or-operator-updates-a-gateway)
    - [Scenario 4.2](#scenario-42-unauthorized-request-missing-or-invalid-token)
    - [Scenario 4.3](#scenario-43-forbidden-access-by-viewer-user)
    - [Scenario 4.4](#scenario-44-gateway-not-found)
    - [Scenario 4.5](#scenario-45-invalid-update-data)
    - [Scenario 4.6](#scenario-46-internal-server-error)

  - [Use case 5, UC5 (Sensor Management)](#uc5-sensor-management)
    - [Scenario 5.1](#scenario-51-admin-or-operator-manages-a-sensor-create-update-delete)
    - [Scenario 5.2](#scenario-52-unauthorized-access-missing-or-invalid-token)
    - [Scenario 5.3](#scenario-53-unauthorized-role-viewer-access)
    - [Scenario 5.4](#scenario-54-sensor-not-found)
    - [Scenario 5.5](#scenario-55-sensor-already-exists)
    - [Scenario 5.6](#scenario-56-server-error-during-sensor-operation)

  - [Use case 6, UC6 (Create Sensor)](#uc6-create-sensor)
    - [Scenario 6.1](#scenario-61-admin-or-operator-creates-a-new-sensor)
    - [Scenario 6.2](#scenario-62-unauthorized-request-missing-or-invalid-token)
    - [Scenario 6.3](#scenario-63-forbidden-access-viewer-user)
    - [Scenario 6.4](#scenario-64-sensor-already-exists)
    - [Scenario 6.5](#scenario-65-invalid-input-data)
    - [Scenario 6.6](#scenario-66-server-error-during-sensor-creation)

  - [Use case 7, UC7 (Delete Sensor)](#uc7-delete-sensor)
    - [Scenario 7.1](#scenario-71-admin-or-operator-deletes-a-sensor)
    - [Scenario 7.2](#scenario-72-unauthorized-request-missing-or-invalid-token)
    - [Scenario 7.3](#scenario-73-forbidden-access-viewer-user)
    - [Scenario 7.4](#scenario-74-sensor-not-found)
    - [Scenario 7.5](#scenario-75-server-error-during-deletion)

  - [Use case 8, UC8 (Update Sensor)](#uc8-update-sensor)
    - [Scenario 8.1](#scenario-81-admin-or-operator-updates-a-sensor)
    - [Scenario 8.2](#scenario-82-unauthorized-request-missing-or-invalid-token)
    - [Scenario 8.3](#scenario-83-forbidden-access-viewer-user)
    - [Scenario 8.4](#scenario-84-sensor-not-found)
    - [Scenario 8.5](#scenario-85-invalid-input-data)
    - [Scenario 8.6](#scenario-86-server-error-during-update)

  - [Use case 9, UC9 (Network Management)](#uc9-network-management)
    - [Scenario 9.1](#scenario-91-admin-or-operator-manages-a-network-create-update-delete)
    - [Scenario 9.2](#scenario-92-unauthorized-request-missing-or-invalid-token)
    - [Scenario 9.3](#scenario-93-forbidden-access)
    - [Scenario 9.4](#scenario-94-network-not-found)
    - [Scenario 9.5](#scenario-95-network-already-exists)
    - [Scenario 9.6](#scenario-96-server-error-during-network-operation)

  - [Use case 10, UC10 (Create Network)](#uc10-create-network)
    - [Scenario 10.1](#scenario-101-admin-or-operator-creates-a-new-network)
    - [Scenario 10.2](#scenario-102-unauthorized-request-missing-or-invalid-token)
    - [Scenario 10.3](#scenario-103-forbidden-access-viewer-role)
    - [Scenario 10.4](#scenario-104-network-already-exists)
    - [Scenario 10.5](#scenario-105-invalid-input-data)
    - [Scenario 10.6](#scenario-106-server-error-during-network-creation)

  - [Use case 11, UC11 (Delete Network)](#uc11-delete-network)
    - [Scenario 11.1](#scenario-111-admin-or-operator-deletes-a-network)
    - [Scenario 11.2](#scenario-112-unauthorized-request-missing-or-invalid-token)
    - [Scenario 11.3](#scenario-113-forbidden-access-viewer-role)
    - [Scenario 11.4](#scenario-114-network-not-found)
    - [Scenario 11.5](#scenario-115-server-error-during-deletion)

  - [Use case 12, UC12 (Update Network)](#uc12-update-network)
    - [Scenario 12.1](#scenario-121-admin-or-operator-updates-a-network)
    - [Scenario 12.2](#scenario-122-unauthorized-request-missing-or-invalid-token)
    - [Scenario 12.3](#scenario-123-forbidden-access)
    - [Scenario 12.4](#scenario-124-network-not-found)
    - [Scenario 12.5](#scenario-125-invalid-update-data)
    - [Scenario 12.6](#scenario-126-server-error-during-network-update)

  - [Use case 13, UC13 (User Management)](#uc13-user-management)
    - [Scenario 13.1](#scenario-131-admin-manages-users-create-retrieve-delete)
    - [Scenario 13.2](#scenario-132-unauthorized-access-missing-or-invalid-token)
    - [Scenario 13.3](#scenario-133-forbidden-access-by-non-admin-user)
    - [Scenario 13.4](#scenario-134-user-not-found)
    - [Scenario 13.5](#scenario-135-username-already-exists)
    - [Scenario 13.6](#scenario-136-server-error-during-user-management)

  - [Use case 14, UC14 (Create User)](#uc14-create-user)
    - [Scenario 14.1](#scenario-141-admin-creates-a-new-user)
    - [Scenario 14.2](#scenario-142-unauthorized-request-missing-or-invalid-token)
    - [Scenario 14.3](#scenario-143-forbidden-access-non-admin-user)
    - [Scenario 14.4](#scenario-144-username-already-exists)
    - [Scenario 14.5](#scenario-145-invalid-input-data)
    - [Scenario 14.6](#scenario-146-server-error-during-user-creation)

  - [Use case 15, UC15 (Delete User)](#uc15-delete-user)
    - [Scenario 15.1](#scenario-151-admin-deletes-a-user)
    - [Scenario 15.2](#scenario-152-unauthorized-request-missing-or-invalid-token)
    - [Scenario 15.3](#scenario-153-forbidden-access-non-admin-user)
    - [Scenario 15.4](#scenario-154-user-not-found)
    - [Scenario 15.5](#scenario-155-server-error-during-user-deletion)

  - [Use case 16, UC16 (Retrieve All Users)](#uc16-retrieve-all-users)
    - [Scenario 16.1](#scenario-161-admin-retrieves-all-users)
    - [Scenario 16.2](#scenario-162-unauthorized-request-missing-or-invalid-token)
    - [Scenario 16.3](#scenario-163-forbidden-access-non-admin-role)
    - [Scenario 16.4](#scenario-164-server-error-during-user-retrieval)

  - [Use case 17, UC17 (Retrieve User)](#uc17-retrieve-user)
    - [Scenario 17.1](#scenario-171-admin-retrieves-a-user)
    - [Scenario 17.2](#scenario-172-unauthorized-request-missing-or-invalid-token)
    - [Scenario 17.3](#scenario-173-forbidden-access-non-admin-user)
    - [Scenario 17.4](#scenario-174-user-not-found)
    - [Scenario 17.5](#scenario-175-server-error-during-user-retrieval)

  - [Use case 18, UC18 (Authentication)](#uc18-authentication)
    - [Scenario 18.1](#scenario-181-user-logs-in-successfully)
    - [Scenario 18.2](#scenario-182-missing-or-invalid-credentials)
    - [Scenario 18.3](#scenario-183-authentication-failed)
    - [Scenario 18.4](#scenario-184-server-error-during-authentication)



  - [Use case 19, UC19(Retrieval)](#uc19-retrieval)
    - [Scenario 19.1](#scenario-191-user-retrieves-an-entity-sensor-network-gateway)
    - [Scenario 19.2](#scenario-192-unauthorized-request-missing-or-invalid-token)
    - [Scenario 19.3](#scenario-193-forbidden-access-viewer-with-restricted-access)
    - [Scenario 19.4](#scenario-194-entity-not-found)
    - [Scenario 19.5](#scenario-195-server-error-during-retrieval)

  - [Use case 20, UC20(Specific sensor retrieval)](#uc20-specific-sensor-retrieval)
    - [Scenario 20.1](#scenario-201-user-retrieves-a-specific-sensor)
    - [Scenario 20.2](#scenario-202-unauthorized-request-missing-or-invalid-token)
    - [Scenario 20.3](#scenario-203-forbidden-access-user-not-permitted)
    - [Scenario 20.4](#scenario-204-sensor-not-found)
    - [Scenario 20.5](#scenario-205-server-error-during-sensor-retrieval)

  - [Use case 21, UC21(Specific network retrieval)](#uc21-specific-network-retrieval)
    - [Scenario 21.2](#scenario-212-unauthorized-request-missing-or-invalid-token)
    - [Scenario 21.3](#scenario-213-forbidden-access-role-not-permitted)
    - [Scenario 21.4](#scenario-214-network-not-found)
    - [Scenario 21.5](#scenario-215-server-error-during-network-retrieval)

  - [Use case 22, UC22(Specific gateway retrieval)](#uc22-specific-gateway-retrieval)
    - [Scenario 22.1](#scenario-221-user-retrieves-a-specific-gateway)
    - [Scenario 22.2](#scenario-222-unauthorized-request-missing-or-invalid-token)
    - [Scenario 22.3](#scenario-223-forbidden-access-role-not-allowed)
    - [Scenario 22.4](#scenario-224-gateway-not-found)
    - [Scenario 22.5](#scenario-225-server-error-during-gateway-retrieval)

  - [Use case 23, UC23(All sensors retrieval)](#uc23-all-sensors-retrieval)
    - [Scenario 23.1](#scenario-231-user-retrieves-all-sensors)
    - [Scenario 23.2](#scenario-232-unauthorized-request-missing-or-invalid-token)
    - [Scenario 23.3](#scenario-233-forbidden-access-viewer-or-unauthorized-role)
    - [Scenario 23.4](#scenario-234-server-error-during-sensor-retrieval)

  - [Use case 24, UC24(All network retrieval)](#uc24-all-networks-retrieval)
    - [Scenario 24.1](#scenario-241-user-retrieves-all-networks)
    - [Scenario 24.2](#scenario-242-unauthorized-request-missing-or-invalid-token)
    - [Scenario 24.3](#scenario-243-forbidden-access-viewer-or-restricted-user)
    - [Scenario 24.4](#scenario-244-server-error-during-network-retrieval)

  - [Use case 25, UC25(All gateway retrieval)](#uc25-all-gateways-retrieval)
    - [Scenario 25.1](#scenario-251-user-retrieves-all-gateways)
    - [Scenario 25.2](#scenario-252-unauthorized-request-missing-or-invalid-token)
    - [Scenario 25.3](#scenario-253-forbidden-access-viewer-or-unauthorized-role)
    - [Scenario 25.4](#scenario-254-server-error-during-gateway-retrieval)

  - [Use case 26, UC26(Manage measurement)](#uc26-manage-measurement)
    - [Scenario 26.1](#scenario-261-user-stores-or-retrieves-measurements)
    - [Scenario 26.2](#scenario-262-unauthorized-request-missing-or-invalid-token)
    - [Scenario 26.3](#scenario-263-forbidden-access-unauthorized-role)
    - [Scenario 26.4](#scenario-264-sensor-or-network-not-found)
    - [Scenario 26.5](#scenario-265-server-error-during-measurement-operation)

  - [Use case 27, UC27(Store measurement)](#uc27-store-measurement)
    - [Scenario 27.1](#scenario-271-a-user-or-gateway-stores-a-measurement)
    - [Scenario 27.2](#scenario-272-unauthorized-request-missing-or-invalid-token)
    - [Scenario 27.3](#scenario-273-forbidden-request-unauthorized-sender)
    - [Scenario 27.4](#scenario-274-invalid-or-incomplete-data)
    - [Scenario 27.5](#scenario-275-sensor-not-found)
    - [Scenario 27.6](#scenario-276-server-error-during-measurement-storage)

  - [Use case 28, UC28(Retrieve measurement)](#uc28-retrieve-measurement-for-a-specific-sensor)
    - [Scenario 28.1](#scenario-281-user-retrieves-measurements-for-a-specific-sensor)
    - [Scenario 28.2](#scenario-282-unauthorized-request-missing-or-invalid-token)
    - [Scenario 28.3](#scenario-283-forbidden-access-unauthorized-role)
    - [Scenario 28.4](#scenario-284-sensor-or-measurements-not-found)
    - [Scenario 28.5](#scenario-285-server-error-during-data-retrieval)

  - [Use case 29, UC29(Retrieve only outliers for a specific-sensor)](#uc29-retrieve-only-outliers-for-a-specific-sensor)
    - [Scenario 29.1](#scenario-291-user-retrieves-outlier-measurements-for-a-specific-sensor)
    - [Scenario 29.2](#scenario-292-unauthorized-request-missing-or-invalid-token)
    - [Scenario 29.3](#scenario-293-forbidden-access-unauthorized-role)
    - [Scenario 29.4](#scenario-294-sensor-or-outlier-data-not-found)
    - [Scenario 29.5](#scenario-295-server-error-during-outlier-retrieval)

  - [Use case 30, UC30(Retrieve-statistics-for-a-specific-sensor)](#uc30-retrieve-statistics-for-a-specific-sensor)
    - [Scenario 30.1](#scenario-301-user-retrieves-statistics-for-a-specific-sensor)
    - [Scenario 30.2](#scenario-302-unauthorized-request-missing-or-invalid-token)
    - [Scenario 30.3](#scenario-303-forbidden-access-unauthorized-role)
    - [Scenario 30.4](#scenario-304-sensor-or-statistics-not-found)
    - [Scenario 30.5](#scenario-305-server-error-during-statistics-retrieval)

  - [Use case 31, UC31(User retrieves measurements for a networks sensor set)](#scenario-311-user-retrieves-measurements-for-a-networks-sensor-set)
    - [Scenario 31.1](#scenario-311-user-retrieves-measurements-for-a-networks-sensor-set)
    - [Scenario 31.2](#scenario-312-unauthorized-request-missing-or-invalid-token)
    - [Scenario 31.3](#scenario-313-forbidden-access-unauthorized-role)
    - [Scenario 31.4](#scenario-314-network-or-associated-sensors-not-found)
    - [Scenario 31.5](#scenario-315-server-error-during-network-measurements-retrieval)

  - [Use case 32, UC32(Retrieve outlier measurement for set of sensors of a specific network)](#uc32-retrieve-outlier-measurement-for-set-of-sensors-of-a-specific-network)
    - [Scenario 32.1](#scenario-321-user-retrieves-outlier-measurements-for-a-network)
    - [Scenario 32.2](#scenario-322-unauthorized-request-missing-or-invalid-token)
    - [Scenario 32.3](#scenario-323-forbidden-access-unauthorized-role)
    - [Scenario 32.4](#scenario-324-network-or-outlier-data-not-found)
    - [Scenario 32.5](#scenario-325-server-error-during-outlier-retrieval)

  - [Use case 33, UC33(Retrieve statistics for a set of sensors of a specific network)](#uc33-retrieve-statistics-for-a-set-of-sensors-of-a-specific-network)
    - [Scenario 33.1](#scenario-331-user-retrieves-statistics-for-all-sensors-in-a-network)
    - [Scenario 33.2](#scenario-332-unauthorized-request-missing-or-invalid-token)
    - [Scenario 33.3](#scenario-333-forbidden-access-unauthorized-role)
    - [Scenario 33.4](#scenario-334-network-or-statistics-not-found)
    - [Scenario 33.5](#scenario-335-server-error-during-statistics-retrieval)


- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)


# Informal description

GeoControl is a software system designed for monitoring physical and environmental variables in various contexts: from hydrogeological analyses of mountain areas to the surveillance of historical buildings, and even the control of internal parameters (such as temperature or lighting) in residential or working environments.

# Business Model

GeoControl is a modular environmental monitoring system designed primarily as a government-funded public service. It provides continuous measurement, analysis, and alerting functionalities for various physical and environmental parameters (e.g., temperature, inclination, lighting). The system is adaptable across domains such as hydrogeological risk prevention, infrastructure monitoring, and smart building management.

![GeoControl Context Diagram](canvas.png)


| Element               | Description                                                                                                                                     |
|-----------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| **Customer Segments** | - **Public administrations** (e.g., mountain municipalities)<br> - **Environmental monitoring agencies**<br> - **Facility and infrastructure managers** (e.g., tunnels, bridges, historical buildings)<br> - **Cultural heritage organizations** (e.g., preservation of monuments and museums)<br> - **Public research and educational institutions** (e.g., universities, research centers) |
| **Value Proposition** | - **Real-time monitoring** of physical and environmental parameters<br> - **Early anomaly detection** through statistical analysis of sensor data<br> - **Modular architecture** adaptable to various monitoring contexts<br> - **Reliable data acquisition** with minimal measurement loss<br> - **Secure access control** with role-based permissions (Admin, Operator, Viewer) |
| **Revenue Streams**   | - **Governmental funding** allocated from public safety, environmental protection, and heritage preservation budgets<br> - **Grants and subsidies** from regional, national, or international development and research initiatives<br> - **Institutional partnerships** for project-specific enhancements and innovation<br> - **Collaborative research funding** for development of advanced analytical methods and system improvements<br> - **Training and knowledge transfer** supported by governmental programs |


# Stakeholders

| **Stakeholder**            | **Description**                                                                                                   |
|----------------------------|-------------------------------------------------------------------------------------------------------------------|
| **Public Entities**        | Government agencies and municipalities that commissioned or utilize the system for territorial monitoring.       |
| **Operator Users**         | Users managing field devices, inserting data, and maintaining measurement quality.                                |
| **Viewer Users**           | Users accessing system data in read-only mode for analytics or oversight.                                         |
| **Admin Users**            | Users responsible for managing system configurations, access control, and security.                               |
| **Development Team**       | Engineers and designers responsible for building, maintaining, and evolving the GeoControl platform.              |
| **Hardware Provider**      | Entities supplying sensors and gateways used for environmental data collection.                                   |
| **Funding Bodies**         | Governmental or institutional entities responsible for financing and supporting the GeoControl project.           |
| **Gateway** *(⚠️ Not a Human Actor)* | ⚠️ **Important Note**: The Gateway is a **physical device**, not a human stakeholder. While not an actor like Viewer or Operator, it plays a **crucial intermediary role** in the system by receiving data from sensors and transmitting it to GeoControl. Included here to reflect its significance in system interactions (as seen in the Context Diagram). |


## Context Diagram
![GeoControl Context Diagram](context-diagram.jpg)

## Interfaces

| **Actor**        | **Logical Interface**                                                                 | **Physical Interface**                             |
|------------------|----------------------------------------------------------------------------------------|----------------------------------------------------|
| Admin User       | Full access to backend APIs: manage users, networks, devices, measurements             | HTTPS REST API via external client (e.g., Postman, curl, scripts) |
| Operator User    | Manage topology (networks, gateways, sensors) and submit measurements                  | HTTPS REST API via external client                 |
| Viewer User      | Read-only access to sensor data and statistics                                         | HTTPS REST API via external client                 |
| Gateway *(device)* | Transmits sensor measurements with timestamps in JSON format                          | Serial-to-Gateway → HTTPS POST to measurement endpoint |

# Stories and Personas

### Persona 1: Marco Rossi – Admin
**Background:** Marco is a senior IT manager at the Union of Mountain Communities. He oversees system integrity and security.

**Story:** Marco logs into GeoControl weekly to review user activity logs. One day, he notices suspicious API usage from a Viewer account accessing more data than expected. After a quick investigation, he uses his admin privileges to disable the account and generate a new one for the affected user. He also resets the token to ensure continued system security and reports the incident to IT compliance.

---

### Persona 2: Laura Bianchi – Operator
**Background:** Laura is an environmental technician responsible for configuring and managing sensor networks across hydrogeological risk areas.

**Story:** Laura receives a shipment of gateway devices and sensors for a flood-prone river valley. She logs into the web dashboard, creates a new network, registers each gateway by MAC address, and assigns sensors accordingly. After Maintenance Teams install the hardware in the field, Laura remotely verifies communication and pushes configuration settings using the REST API. She monitors incoming measurements to ensure the network is functioning properly.

---

### Persona 3: Enrico De Luca – Viewer
**Background:** Enrico is a municipal official who monitors environmental risks like landslides and heavy rainfall but doesn’t have technical expertise.

**Story:** Enrico checks the GeoControl dashboard every morning for rainfall and soil moisture data relevant to his municipality. He downloads automated weekly summary reports and forwards them to civil protection authorities. Although he can’t configure devices, he appreciates clear visual dashboards and alerts when thresholds are exceeded.



# Functional and non functional requirements

## Functional Requirements

|   ID    | Description                                           |
| :-----: |------------------------------------------------------|
| **FR1** | **User authentication**                              |
| FR1.1   | Authenticate user and return a bearer token          |
| **FR2** | **User management**                                  |
| FR2.1   | Retrieve all users                                   |
| FR2.2   | Create a new user                                    |
| FR2.3   | Retrieve a specific user                             |
| FR2.4   | Delete a user                                        |
| **FR3** | **Network management**                               |
| FR3.1   | Retrieve all networks                                |
| FR3.2   | Create a new network                                 |
| FR3.3   | Retrieve a specific network                          |
| FR3.4   | Update a network                                     |
| FR3.5   | Delete a network                                     |
| **FR4** | **Gateway management**                               |
| FR4.1   | Retrieve all gateways of a network                   |
| FR4.2   | Create a new gateway for a network                   |
| FR4.3   | Retrieve a specific gateway                          |
| FR4.4   | Update a gateway                                     |
| FR4.5   | Delete a gateway                                     |
| **FR5** | **Sensor management**                                |
| FR5.1   | Retrieve all sensors of a gateway                    |
| FR5.2   | Create a new sensor for a gateway                    |
| FR5.3   | Retrieve a specific sensor                           |
| FR5.4   | Update a sensor                                      |
| FR5.5   | Delete a sensor                                      |
| **FR6** | **Sensor management for measurements/statistics**    |
| FR6.1  | Retrieve measurements for a set of sensors of a network |
| FR6.2  | Retrieve statistics for a set of sensors                |
| FR6.3  | Retrieve outlier measurements for a set of sensors      |
| FR6.4  | Store measurements for a sensor                         |
| FR6.5  | Retrieve measurements for a specific sensor             |
| FR6.6  | Retrieve statistics for a specific sensor               |
| FR6.7  | Retrieve outlier measurements for a specific sensor     |



## Non-Functional Requirements


<Constraints on Functional Requirements>




  ID   | Type           | Description                                                                                                               | Refers to          |
|-------|----------------|---------------------------------------------------------------------------------------------------------------------------|--------------------|
| NFR1  | Reliability     | The system shall process and store incoming measurements from each sensor sent every 10 minutes, ensuring no more than 6 measurements per year, per sensor, are lost. | FR6                |
| NFR2  | Efficiency      | The system shall return 90% of sensor-related responses (e.g., measurement retrieval) within 2 seconds under nominal load.| FR6.1, FR6.5       |
| NFR3  | Security        | The system shall implement token-based authentication and encrypt all data using TLS 1.2+ for transit and AES-256 at rest.| FR1, FR2           |
| NFR4  | Portability     | The system shall be containerized and deployable on internal Linux-based servers, supporting staging and production environments without code changes. | All FRs            |
| NFR5  | Maintainability | The system shall allow updates to individual components without requiring full redeployment and maintain 80% unit test coverage. | All FRs      |
| NFR6  | Usability       | The system shall provide error messages with a unique error code, HTTP status, and a human-readable English explanation. | All FRs            |
| NFR7  | Functionality   | The system shall enforce access control policies by role (Admin, Operator, Viewer) and compute mean, variance, and outlier thresholds based on received sensor data. | FR1–FR6        |


# Use case diagram and use cases
## Use case diagram

![GeoControl Context Diagram](usecase7.jpg)

- [⬆Get Back to top⬆](#contents)
### UC1: Gateway Management

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'Operator'` |
|  Post condition  | Gateways are created, updated, retrieved, or deleted successfully |
| Nominal Scenario | Admin logs in → navigates to gateway management → performs create/update/delete/retrieve via API |
|     Variants     | |
|    Exceptions    | - **401**: Unauthorized (missing or invalid token)<br> - **403**: Forbidden (insufficient permissions)<br> - **404**: Gateway not found<br> - **409**: Gateway already exists<br> - **500**: Server error |

#### Scenario 1.1: Admin or operator creates a new gateway

|  Scenario  | Admin or operator creates a new gateway |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
| Post condition | New gateway is created and stored successfully |
| Step# | Description |
|   1   | Admin or operator logs into the system |
|   2   | Navigates to the gateway management section |
|   3   | Clicks “Create Gateway” and fills in required fields |
|   4   | Submits the creation request |
|   5   | System validates input and creates the gateway |
|   6   | Confirmation of creation is displayed to admin |
#### Scenario 1.2: Admin or operaotor updates an existing gateway

|  Scenario  | Admin or operator updates an existing gateway |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway exists and `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
| Post condition | Gateway information is updated successfully |
| Step# | Description |
|   1   | Admin or operator logs into the system |
|   2   | Navigates to the gateway management section |
|   3   | Selects the gateway to update |
|   4   | Modifies the gateway fields |
|   5   | Submits the update request |
|   6   | System validates and updates the gateway |
|   7   | Update confirmation is shown |
#### Scenario 1.3: Admin or operator deletes a gateway

|  Scenario  | Admin or operator deletes a gateway |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway exists and `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
| Post condition | Gateway is permanently deleted from the system |
| Step# | Description |
|   1   | Admin or operator logs in |
|   2   | Opens the gateway management interface |
|   3   | Selects the gateway to delete |
|   4   | Confirms deletion action |
|   5   | System deletes the gateway and confirms the action |
#### Scenario 1.4: User retrieves a specific or all gateways

|  Scenario  | Admin retrieves a specific or all gateways |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.isAuthenticated == true ` |
| Post condition | Gateway data is successfully retrieved and displayed |
| Step# | Description |
|   1   | user logs in |
|   2   | Accesses the gateway management section |
|   3   | Selects retrieval action (all or by ID) |
|   4   | System fetches gateway data from database |
|   5   | Gateway data is presented to admin |
#### Scenario 1.5: Unauthorized access (missing or invalid token)

|  Scenario  | Unauthorized access (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is not logged in or token is invalid |
| Post condition | Request is rejected with a 401 error |
| Step# | Description |
|   1   | Unauthenticated user sends a request to manage a gateway |
|   2   | System checks for valid authentication token |
|   3   | Token is missing or invalid |
|   4   | System returns a `401 Unauthorized` response |
#### Scenario 1.6: Forbidden access (viewer tries managing gateways)

|  Scenario  | Forbidden access |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.isAuthenticated == true && user.role == 'viewer'` |
| Post condition | Request is denied with a 403 error |
| Step# | Description |
|   1   | Authenticated user with a non-admin or non-operator role sends a gateway management request |
|   2   | System checks user role |
|   3   | Role is not authorized for the action |
|   4   | System returns a `403 Forbidden` response |
#### Scenario 1.7: Gateway not found (retrieve/update/delete)

|  Scenario  | Gateway not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway ID is invalid or does not exist |
| Post condition | Operation fails with a 404 error |
| Step# | Description |
|   1   | Admin submits a request with a non-existent gateway ID |
|   2   | System searches for the gateway in the database |
|   3   | No matching record is found |
|   4   | System returns a `404 Not Found` response |

#### Scenario 1.8: Gateway already exists (on create)

|  Scenario  | Gateway already exists |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway with same unique ID or address already exists |
| Post condition | Creation is rejected with a 409 error |
| Step# | Description |
|   1   | Admin or operator attempts to create a new gateway |
|   2   | System checks for uniqueness constraints (e.g., name, ID, IP) |
|   3   | A duplicate is found in the database |
|   4   | System returns a `409 Conflict` response |

#### Scenario 1.9: Server error during gateway operation

|  Scenario  | Server error during gateway operation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System backend encounters an unexpected failure |
| Post condition | Action fails with a 500 error |
| Step# | Description |
|   1   | Admin or operator sends a valid request to manage a gateway |
|   2   | System begins processing the request |
|   3   | An internal server error (e.g., DB crash, unhandled exception) occurs |
|   4   | System returns a `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC2: Create Gateway

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
|  Post condition  | A new gateway is created and stored in the system |
| Nominal Scenario | Admin sends a POST request with gateway details to the API |
|     Variants     |  |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Non-admin access<br> - **409**: Gateway already exists<br> - **400**: Invalid input<br> - **500**: Server error |

#### Scenario 2.1: Admin creates a new gateway

|  Scenario  | Admin or Operator creates a new gateway |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
| Post condition | Gateway is created and acknowledged with a success message |
| Step# | Description |
|   1   | Admin or operator logs in |
|   2   | Navigates to gateway creation UI or sends API POST request |
|   3   | Fills in or sends data: name, location, network, etc. |
|   4   | Submits the request |
|   5   | System validates input and stores the gateway |
|   6   | Success response is returned |
#### Scenario 2.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks a valid token |
| Post condition | Request is rejected with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin sends a create request without a token or with an invalid one |
|   2   | System validates authentication |
|   3   | Token is invalid or missing |
|   4   | System returns a `401` error |
#### Scenario 2.3: Forbidden request by viewr user

|  Scenario  | Forbidden request by viewer |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.role == 'viewer'`  |
| Post condition | Request is denied with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer tries to create a gateway |
|   2   | System checks role permissions |
|   3   | Role is unauthorized for gateway creation |
|   4   | System returns `403 Forbidden` |
#### Scenario 2.4: Gateway already exists

|  Scenario  | Gateway already exists |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A gateway with the same unique ID or metadata already exists |
| Post condition | Creation is blocked with `409 Conflict` |
| Step# | Description |
|   1   | Admin or operator submits a new gateway creation request |
|   2   | System checks for duplicates in DB |
|   3   | Conflict is found |
|   4   | System returns `409 Conflict` |
#### Scenario 2.5: Invalid input (missing fields or malformed request)

|  Scenario  | Invalid input on gateway creation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | JSON/body data is incomplete or malformed |
| Post condition | Request is rejected with `400 Bad Request` |
| Step# | Description |
|   1   | Admin or operator submits gateway data with missing/invalid fields |
|   2   | System parses and validates input |
|   3   | Validation fails |
|   4   | System returns `400 Bad Request` |

#### Scenario 2.6: Internal server error

|  Scenario  | Internal server error during gateway creation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System fails unexpectedly while processing a valid request |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin or operator sends a valid gateway creation request |
|   2   | System begins processing |
|   3   | A backend failure occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC3: Delete Gateway

| Actors Involved  | Admin or Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'`|
|  Post condition  | The specified gateway is removed from the system |
| Nominal Scenario | Admin or operator sends a DELETE request to the gateway endpoint with a valid ID |
|     Variants     |  |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Non-admin access<br> - **404**: Gateway not found<br> - **500**: Server error |

#### Scenario 3.1: Admin or operator deletes a gateway

|  Scenario  | Admin or Operator deletes a gateway |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway exists and user is an authenticated admin or operator |
| Post condition | Gateway is permanently deleted from the system |
| Step# | Description |
|   1   | Admin or operator logs in |
|   2   | Navigates to the gateway management panel or sends DELETE API call |
|   3   | Selects a specific gateway by ID |
|   4   | Confirms deletion (in UI) or sends request |
|   5   | System verifies existence and deletes the gateway |
|   6   | Confirmation response is returned |
#### Scenario 3.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks a valid token |
| Post condition | System denies access with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator sends a DELETE request without a valid token |
|   2   | System validates authentication |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 3.3: Forbidden request by viewer user

|  Scenario  | Forbidden request by viewer user |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.role == 'viewer'` |
| Post condition | Action is blocked with `403 Forbidden` |
| Step# | Description |
|   1   |  Viewer sends a DELETE request |
|   2   | System checks user permissions |
|   3   | User lacks admin or operator role |
|   4   | System returns `403 Forbidden` |
#### Scenario 3.4: Gateway not found

|  Scenario  | Gateway not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway ID provided does not exist |
| Post condition | Deletion fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin sends a DELETE request with an invalid or non-existent ID |
|   2   | System searches for the gateway |
|   3   | No match is found |
|   4   | System returns `404 Not Found` |
#### Scenario 3.5: Server error during deletion

|  Scenario  | Server error during deletion |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Valid request is sent but system fails internally |
| Post condition | Operation fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin or operator sends a valid DELETE request |
|   2   | System processes the deletion |
|   3   | An internal error occurs (e.g., DB issue) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC4: Update Gateway

| Actors Involved  | Admin and Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
|  Post condition  | The gateway information is updated in the system |
| Nominal Scenario | Admin or operator sends a PUT request to update an existing gateway by ID |
|     Variants     |  |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Non-admin access<br> - **404**: Gateway not found<br> - **400**: Invalid data<br> - **500**: Server error |

#### Scenario 4.1: Admin or operator updates a gateway

|  Scenario  | Admin or operator updates a gateway |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway exists and user is an authenticated admin or operator |
| Post condition | Gateway details are successfully updated |
| Step# | Description |
|   1   | Admin or operator logs into the system |
|   2   | Navigates to gateway management section or uses PUT API |
|   3   | Selects a gateway by ID |
|   4   | Enters new values for the fields to update |
|   5   | Submits the update request |
|   6   | System validates input, updates the record |
|   7   | Confirmation is returned |
#### Scenario 4.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is made without a valid token |
| Post condition | System rejects with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator sends an update request without token or with an invalid token |
|   2   | System checks authentication |
|   3   | Token is invalid or missing |
|   4   | System returns `401 Unauthorized` |
#### Scenario 4.3: Forbidden access by viewer user

|  Scenario  | Forbidden access by viewer user |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.role == 'viewer'` |
| Post condition | Update request is blocked with `403 Forbidden` |
| Step# | Description |
|   1   |  Viewer attempts to update a gateway |
|   2   | System checks role |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 4.4: Gateway not found

|  Scenario  | Gateway not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway ID does not exist in the system |
| Post condition | Update fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin or operator sends a PUT request for a non-existent gateway |
|   2   | System searches for the ID |
|   3   | No gateway found |
|   4   | System returns `404 Not Found` |
#### Scenario 4.5: Invalid update data

|  Scenario  | Invalid update data |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sent update body contains missing or malformed fields |
| Post condition | System rejects with `400 Bad Request` |
| Step# | Description |
|   1   | Admin or operator sends update request with incomplete or wrong field values |
|   2   | System validates input |
|   3   | Validation fails |
|   4   | System returns `400 Bad Request` |
#### Scenario 4.6: Internal server error

|  Scenario  | Internal server error during gateway update |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System fails during update process |
| Post condition | Returns `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin or operator sends valid update request |
|   2   | System processes update |
|   3   | Backend error occurs (e.g., DB write failure) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC5: Sensor Management

| Actors Involved  | Admin or Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
|  Post condition  | Sensors are created, updated, retrieved, or deleted successfully |
| Nominal Scenario | Admin or operator accesses the sensor management interface to perform actions |
|     Variants     |  |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Unauthorized role<br> - **404**: Sensor not found<br> - **409**: Sensor already exists<br> - **500**: Server error |

#### Scenario 5.1: Admin or Operator manages a sensor (create, update, delete)

|  Scenario  | Admin or Operator manages a sensor (create, update, delete) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'admin'` |
| Post condition | Sensor is created, modified, or deleted successfully |
| Step# | Description |
|   1   | Admin or operator logs in |
|   2   | Navigates to the sensor management section |
|   3   | Chooses an action: create, update, or delete |
|   4   | Submits relevant sensor data or ID |
|   5   | System processes the request and confirms the result |
#### Scenario 5.2: Unauthorized access (missing or invalid token)

|  Scenario  | Unauthorized access (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is unauthenticated |
| Post condition | System returns `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator sends a request without valid token |
|   2   | System checks authentication header |
|   3   | No valid token is found |
|   4   | System returns `401 Unauthorized` |
#### Scenario 5.3: Unauthorized role (viewer access)

|  Scenario  | Unauthorized role  |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user is an viewer |
| Post condition | Access is blocked with `403 Forbidden` |
| Step# | Description |
|   1   |  Viewer tries to manage sensors |
|   2   | System checks user role |
|   3   | User lacks admin privileges |
|   4   | System returns `403 Forbidden` |
#### Scenario 5.4: Sensor not found

|  Scenario  | Sensor not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor ID does not exist |
| Post condition | Operation fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin or operator submits update or delete for a non-existent sensor |
|   2   | System searches the database |
|   3   | No matching record is found |
|   4   | System returns `404 Not Found` |
#### Scenario 5.5: Sensor already exists

|  Scenario  | Sensor already exists |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Duplicate sensor with same ID or label exists |
| Post condition | Creation fails with `409 Conflict` |
| Step# | Description |
|   1   | Admin or operator submits a sensor creation request |
|   2   | System checks for existing sensor |
|   3   | A duplicate is found |
|   4   | System returns `409 Conflict` |
#### Scenario 5.6: Server error during sensor operation

|  Scenario  | Server error during sensor operation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System backend fails unexpectedly |
| Post condition | Action fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin or operator submits a valid request |
|   2   | System begins processing |
|   3   | A server-side error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)


### UC6: Create Sensor

| Actors Involved  | Admin or Operator|
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
|  Post condition  | A new sensor is created and linked to its gateway or network |
| Nominal Scenario | Admin or operator ubmits a POST request with sensor details to the API |
|     Variants     | |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Unauthorized role<br> - **409**: Sensor already exists<br> - **400**: Invalid input<br> - **500**: Server error |

#### Scenario 6.1: Admin or operator creates a new sensor

|  Scenario  | Admin or operator creates a new sensor |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
| Post condition | Sensor is saved and acknowledged by the system |
| Step# | Description |
|   1   | Admin or operator logs into the system |
|   2   | Navigates to the sensor creation interface or sends API POST |
|   3   | Fills in or sends sensor metadata (e.g., type, name, gateway ID) |
|   4   | Submits the creation request |
|   5   | System validates the input |
|   6   | Sensor is stored and a confirmation is returned |
#### Scenario 6.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks a valid authentication token |
| Post condition | Request is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator submits sensor creation request without a valid token |
|   2   | System checks token |
|   3   | Token is invalid or missing |
|   4   | System returns `401 Unauthorized` |
#### Scenario 6.3: Forbidden access (viewer user)

|  Scenario  | Forbidden access (viewer user) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but not an admin or operator |
| Post condition | Action is denied with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer tries to create a sensor |
|   2   | System checks user role |
|   3   | Role is not allowed to create sensors |
|   4   | System returns `403 Forbidden` |
#### Scenario 6.4: Sensor already exists

|  Scenario  | Sensor already exists |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A sensor with the same ID or label already exists |
| Post condition | Creation fails with `409 Conflict` |
| Step# | Description |
|   1   | Admin or operator submits sensor creation request |
|   2   | System checks for duplicates |
|   3   | Sensor with same ID is found |
|   4   | System returns `409 Conflict` |
#### Scenario 6.5: Invalid input data

|  Scenario  | Invalid input data |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request has missing or malformed fields |
| Post condition | Request is rejected with `400 Bad Request` |
| Step# | Description |
|   1   | Admin or operator sends sensor creation with incomplete or wrong fields |
|   2   | System parses and validates the input |
|   3   | Validation fails |
|   4   | System returns `400 Bad Request` |
#### Scenario 6.6: Server error during sensor creation

|  Scenario  | Server error during sensor creation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails during valid request |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin or operator submits valid sensor creation request |
|   2   | System starts to store the sensor |
|   3   | Internal backend issue occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC7: Delete Sensor

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
|  Post condition  | The specified sensor is removed from the system |
| Nominal Scenario | Admin sends a DELETE request with a valid sensor ID |
|     Variants     | |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Unauthorized role<br> - **404**: Sensor not found<br> - **500**: Server error |
#### Scenario 7.1: Admin or operator deletes a sensor

|  Scenario  | Admin or operator deletes a sensor |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor exists and user is an authenticated admin |
| Post condition | Sensor is permanently deleted |
| Step# | Description |
|   1   | Admin or operator logs into the system |
|   2   | Navigates to the sensor management section or sends DELETE API call |
|   3   | Selects the sensor to delete by ID |
|   4   | Confirms the deletion action |
|   5   | System verifies and deletes the sensor |
|   6   | Confirmation message is returned |
#### Scenario 7.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is made without valid token |
| Post condition | Request is rejected with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator sends a DELETE request without a valid token |
|   2   | System checks authentication |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 7.3: Forbidden access (viewer user)

|  Scenario  | Forbidden access (viewer user) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user is viewer |
| Post condition | Deletion is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer sends a DELETE request |
|   2   | System checks user role |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 7.4: Sensor not found

|  Scenario  | Sensor not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor ID does not match any existing record |
| Post condition | Deletion fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin or operator sends DELETE request with invalid or non-existent ID |
|   2   | System searches the database |
|   3   | No matching sensor is found |
|   4   | System returns `404 Not Found` |
#### Scenario 7.5: Server error during deletion

|  Scenario  | Server error during deletion |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend error occurs during valid request |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin or operator submits a valid DELETE request |
|   2   | System begins processing |
|   3   | An internal error occurs (e.g., database failure) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC8: Update Sensor

| Actors Involved  | Admin,Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin'\|\| user.role == 'operator'` |
|  Post condition  | Sensor data is updated successfully in the system |
| Nominal Scenario | Admin or operator sends a PUT request with updated fields and sensor ID |
|     Variants     | |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Unauthorized role<br> - **404**: Sensor not found<br> - **400**: Invalid input<br> - **500**: Server error |

#### Scenario 8.1: Admin or operator updates a sensor

|  Scenario  | Admin or operator updates a sensor |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor exists and admin is authenticated |
| Post condition | Sensor data is updated in the system |
| Step# | Description |
|   1   | Admin or operator logs in |
|   2   | Navigates to the sensor management section or uses PUT API |
|   3   | Selects sensor to update via ID |
|   4   | Enters updated values in the request body |
|   5   | Submits the update request |
|   6   | System validates and updates the sensor |
|   7   | Confirmation message is returned |
#### Scenario 8.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request has no token or invalid one |
| Post condition | System rejects request with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator sends update request without token or with invalid token |
|   2   | System checks for authorization header |
|   3   | No valid token found |
|   4   | System returns `401 Unauthorized` |
#### Scenario 8.3: Forbidden access (viewer user)

|  Scenario  | Forbidden access (viewer user) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user lacks admin or operator rights |
| Post condition | Access denied with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer submits a PUT request |
|   2   | System checks user role |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 8.4: Sensor not found

|  Scenario  | Sensor not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Provided sensor ID doesn't exist |
| Post condition | Request fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin or operator sends PUT request with invalid or unknown sensor ID |
|   2   | System looks up the sensor |
|   3   | No match is found |
|   4   | System returns `404 Not Found` |
#### Scenario 8.5: Invalid input data

|  Scenario  | Invalid input data |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Fields are missing or formatted incorrectly |
| Post condition | Update is rejected with `400 Bad Request` |
| Step# | Description |
|   1   | Admin or operator sends malformed JSON or invalid field types |
|   2   | System parses and validates input |
|   3   | Validation fails |
|   4   | System returns `400 Bad Request` |
#### Scenario 8.6: Server error during update

|  Scenario  | Server error during update |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails while processing update |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin sends a valid PUT request |
|   2   | System starts update operation |
|   3   | Internal error occurs (e.g., DB timeout) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC9: Network Management

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
|  Post condition  | Networks are created, updated, retrieved, or deleted successfully |
| Nominal Scenario | Admin or operator accesses the network management interface to perform operations |
|     Variants     |  |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Unauthorized role<br> - **404**: Network not found<br> - **409**: Network already exists<br> - **500**: Server error |

#### Scenario 9.1: Admin or Operator manages a network (create, update, delete)

|  Scenario  | Admin or Operator manages a network (create, update, delete) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Admin or operator is authenticated and has access to network management |
| Post condition | The requested network action is completed successfully |
| Step# | Description |
|   1   | Admin or operator logs in |
|   2   | Navigates to the network management panel |
|   3   | Selects an action (create, update, delete) |
|   4   | Fills in or selects network data |
|   5   | Submits the request |
|   6   | System processes the request and returns confirmation |
#### Scenario 9.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks a valid authentication token |
| Post condition | Action is rejected with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator sends a request without a valid token |
|   2   | System validates the request |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 9.3: Forbidden access

|  Scenario  | Forbidden access (viewer role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user is not an admin or operator |
| Post condition | Access is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer attempts network action |
|   2   | System checks user role |
|   3   | User lacks required privileges |
|   4   | System returns `403 Forbidden` |
#### Scenario 9.4: Network not found

|  Scenario  | Network not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Network ID provided does not exist |
| Post condition | Action fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin or operator submits update/delete for a non-existent network |
|   2   | System looks up the network ID |
|   3   | No match is found |
|   4   | System returns `404 Not Found` |
#### Scenario 9.5: Network already exists

|  Scenario  | Network already exists |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Duplicate network name or ID exists |
| Post condition | Creation fails with `409 Conflict` |
| Step# | Description |
|   1   | Admin or operator submits a new network creation request |
|   2   | System checks for existing network ID or name |
|   3   | A conflict is found |
|   4   | System returns `409 Conflict` |
#### Scenario 9.6: Server error during network operation

|  Scenario  | Server error during network operation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails during request processing |
| Post condition | Action fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin or operator sends a valid network request |
|   2   | System begins processing |
|   3   | Internal error occurs (e.g., database failure) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC10: Create Network

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'`|
|  Post condition  | A new network is created and stored in the system |
| Nominal Scenario | Admin or operator sends a POST request with network data to the system |
|     Variants     ||
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Unauthorized role<br> - **409**: Network already exists<br> - **400**: Invalid input<br> - **500**: Server error |

#### Scenario 10.1: Admin or operator creates a new network

|  Scenario  | Admin or operator creates a new network |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Admin or operator is authenticated and has permission to create networks |
| Post condition | A new network is added to the database |
| Step# | Description |
|   1   | Admin or operator logs into the system |
|   2   | Navigates to the network creation interface or sends a POST API request |
|   3   | Fills in network details (name, location, optional metadata) |
|   4   | Submits the creation request |
|   5   | System validates the input and checks for conflicts |
|   6   | Network is created and confirmation is returned |
#### Scenario 10.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks a valid authentication token |
| Post condition | Request is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator sends a request without a token or with an invalid one |
|   2   | System checks the request headers |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 10.3: Forbidden access (viewer role)

|  Scenario  | Forbidden access (viewer role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user does not have admin or operator role |
| Post condition | Request is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer attempts to create a network |
|   2   | System checks the user’s role |
|   3   | Role is not permitted for this action |
|   4   | System returns `403 Forbidden` |
#### Scenario 10.4: Network already exists

|  Scenario  | Network already exists |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A network with the same name or ID already exists |
| Post condition | System rejects the request with `409 Conflict` |
| Step# | Description |
|   1   | Admin or operator submits a request to create a new network |
|   2   | System checks for duplicates |
|   3   | A conflict is found in the database |
|   4   | System returns `409 Conflict` |
#### Scenario 10.5: Invalid input data

|  Scenario  | Invalid input data |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Submitted data is incomplete or malformed |
| Post condition | Request is rejected with `400 Bad Request` |
| Step# | Description |
|   1   | Admin or operator submits the request with missing or invalid fields |
|   2   | System parses and validates the input |
|   3   | Validation fails |
|   4   | System returns `400 Bad Request` |
#### Scenario 10.6: Server error during network creation

|  Scenario  | Server error during network creation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System backend encounters an error |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin or operator sends a valid network creation request |
|   2   | System starts processing the request |
|   3   | An internal error occurs (e.g., DB issue) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC11: Delete Network

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
|  Post condition  | The specified network is permanently deleted from the system |
| Nominal Scenario | Admin or operator sends a DELETE request with the network ID |
|     Variants     |  |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Unauthorized role<br> - **404**: Network not found<br> - **500**: Server error |

#### Scenario 11.1: Admin or operator deletes a network

|  Scenario  | Admin or operator deletes a network |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Network exists and admin or operator is authenticated |
| Post condition | Network is deleted from the system |
| Step# | Description |
|   1   | Admin or operator logs in |
|   2   | Navigates to the network management interface or uses DELETE API |
|   3   | Selects or enters the network ID to delete |
|   4   | Confirms the deletion action |
|   5   | System validates and deletes the network |
|   6   | A success confirmation is returned |
#### Scenario 11.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Admin sends a request without a valid token |
| Post condition | Request is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin sends a DELETE request |
|   2   | System checks authentication |
|   3   | Token is invalid or missing |
|   4   | System returns `401 Unauthorized` |
#### Scenario 11.3: Forbidden access (viewer role)

|  Scenario  | Forbidden access  |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks admin or operator rights |
| Post condition | Request is denied with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer sends a DELETE request |
|   2   | System checks user role |
|   3   | Role is not authorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 11.4: Network not found

|  Scenario  | Network not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Provided network ID does not exist |
| Post condition | Request fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin sends a DELETE request with a non-existent ID |
|   2   | System searches the network table |
|   3   | No matching network is found |
|   4   | System returns `404 Not Found` |
#### Scenario 11.5: Server error during deletion

|  Scenario  | Server error during deletion |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System backend fails during operation |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin sends a valid DELETE request |
|   2   | System starts the deletion process |
|   3   | Internal error occurs (e.g., database issue) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC12: Update Network

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin' \|\| user.role == 'operator'` |
|  Post condition  | The specified network's information is successfully updated |
| Nominal Scenario | Admin or operator sends a PUT request with the network ID and updated data |
|     Variants     | |
|    Exceptions    | - **401**: Missing or invalid token<br> - **403**: Unauthorized role<br> - **404**: Network not found<br> - **400**: Invalid input<br> - **500**: Server error |

#### Scenario 12.1: Admin or operator updates a network

|  Scenario  | Admin or operator updates a network |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Network exists and admin or operator is authenticated |
| Post condition | Network details are successfully updated |
| Step# | Description |
|   1   | Admin or operator logs into the system |
|   2   | Navigates to the network management section or uses PUT API |
|   3   | Selects a network by ID |
|   4   | Enters updated network details |
|   5   | Submits the update request |
|   6   | System validates and applies the update |
|   7   | Confirmation is returned |
#### Scenario 12.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | No valid authentication token is provided |
| Post condition | Request is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin or operator sends update request without a valid token |
|   2   | System checks authentication |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 12.3: Forbidden access

|  Scenario  | Forbidden access (viewer user) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks admin or operator privileges |
| Post condition | Update is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Non-admin and non-operator user sends a PUT request |
|   2   | System checks user role |
|   3   | Role is unauthorized for network updates |
|   4   | System returns `403 Forbidden` |
#### Scenario 12.4: Network not found

|  Scenario  | Network not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Network ID does not match any existing record |
| Post condition | Update request fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin sends a PUT request for a non-existent network |
|   2   | System checks the database |
|   3   | No matching network is found |
|   4   | System returns `404 Not Found` |
#### Scenario 12.5: Invalid update data

|  Scenario  | Invalid update data |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request body contains invalid or missing fields |
| Post condition | Request is rejected with `400 Bad Request` |
| Step# | Description |
|   1   | Admin sends malformed JSON or missing required fields |
|   2   | System validates the input |
|   3   | Validation fails |
|   4   | System returns `400 Bad Request` |
#### Scenario 12.6: Server error during network update

|  Scenario  | Server error during network update |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend error occurs while processing update |
| Post condition | Operation fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin sends a valid update request |
|   2   | System processes the request |
|   3   | Internal error occurs (e.g., DB failure) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC13: User Management

| Actors Involved  | Admin |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin'` |
|  Post condition  | Users are created, retrieved, or deleted successfully |
| Nominal Scenario | Admin logs in and performs user management operations via UI or API |
|     Variants     | |
|    Exceptions    | - **401**: Unauthorized (no token)<br> - **403**: Forbidden (non-admin access)<br> - **404**: User not found<br> - **409**: Username already exists<br> - **500**: Server error |

#### Scenario 13.1: Admin manages users (create, retrieve, delete)

|  Scenario  | Admin manages users (create, retrieve, delete) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Admin is logged in and authenticated |
| Post condition | User operation (creation, retrieval, or deletion) is completed successfully |
| Step# | Description |
|   1   | Admin logs into the system |
|   2   | Navigates to the user management interface |
|   3   | Selects desired operation: create, view, or delete |
|   4   | Provides required data or selects user by ID |
|   5   | Submits the request |
|   6   | System processes the action and returns a response |
#### Scenario 13.2: Unauthorized access (missing or invalid token)

|  Scenario  | Unauthorized access (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is sent without a valid token |
| Post condition | System returns `401 Unauthorized` |
| Step# | Description |
|   1   | Admin sends request without authentication |
|   2   | System checks token validity |
|   3   | No valid token found |
|   4   | System returns `401 Unauthorized` |
#### Scenario 13.3: Forbidden access by non-admin user

|  Scenario  | Forbidden access by non-admin user |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but not an admin |
| Post condition | Access is denied with `403 Forbidden` |
| Step# | Description |
|   1   | Non-admin user tries to perform user management |
|   2   | System checks role |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 13.4: User not found

|  Scenario  | User not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Requested user ID does not exist |
| Post condition | Request fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin sends request to retrieve or delete a non-existent user |
|   2   | System searches the database |
|   3   | No user found |
|   4   | System returns `404 Not Found` |
#### Scenario 13.5: Username already exists

|  Scenario  | Username already exists |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Username is already used by another user |
| Post condition | Request is rejected with `409 Conflict` |
| Step# | Description |
|   1   | Admin attempts to create a user with an existing username |
|   2   | System checks for duplicates |
|   3   | Match is found |
|   4   | System returns `409 Conflict` |
#### Scenario 13.6: Server error during user management

|  Scenario  | Server error during user management |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend error occurs while processing request |
| Post condition | System fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin sends a valid user management request |
|   2   | System processes the request |
|   3   | Internal error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC14: Create User

| Actors Involved  | Admin |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin'` |
|  Post condition  | A new user is added to the system with assigned role and credentials |
| Nominal Scenario | Admin sends a POST request with user information to the backend |
|     Variants     | |
|    Exceptions    | - **401**: Unauthorized (no or invalid token)<br> - **403**: Forbidden (non-admin access)<br> - **409**: Username already exists<br> - **400**: Invalid input<br> - **500**: Server error |

#### Scenario 14.1: Admin creates a new user

|  Scenario  | Admin creates a new user |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Admin is logged in with valid token |
| Post condition | A new user account is created |
| Step# | Description |
|   1   | Admin logs into the system |
|   2   | Navigates to the user creation page or sends a POST API request |
|   3   | Fills in required user details (e.g., username, email, role) |
|   4   | Submits the request |
|   5   | System validates input and checks for duplicates |
|   6   | User is created and a success response is returned |
#### Scenario 14.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks a valid authentication token |
| Post condition | System rejects the request with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin submits a request without valid token |
|   2   | System checks the token |
|   3   | Token is invalid or missing |
|   4   | System returns `401 Unauthorized` |
#### Scenario 14.3: Forbidden access (non-admin user)

|  Scenario  | Forbidden access (non-admin user) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but not an admin |
| Post condition | Action is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Operator or Viewer attempts to create a user |
|   2   | System checks user role |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 14.4: Username already exists

|  Scenario  | Username already exists |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Admin submits a request with an existing username |
| Post condition | System rejects with `409 Conflict` |
| Step# | Description |
|   1   | Admin submits the user creation form |
|   2   | System checks for existing usernames |
|   3   | Username is already taken |
|   4   | System returns `409 Conflict` |
#### Scenario 14.5: Invalid input data

|  Scenario  | Invalid input data |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Submitted data is incomplete or incorrectly formatted |
| Post condition | System returns `400 Bad Request` |
| Step# | Description |
|   1   | Admin submits user data with missing fields or invalid values |
|   2   | System parses and validates the input |
|   3   | Validation fails |
|   4   | System returns `400 Bad Request` |
#### Scenario 14.6: Server error during user creation

|  Scenario  | Server error during user creation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend system fails during user creation |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin submits valid user data |
|   2   | System starts the creation process |
|   3   | A backend error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)
 
### UC15: Delete User

| Actors Involved  | Admin |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin'` |
|  Post condition  | The selected user is permanently removed from the system |
| Nominal Scenario | Admin sends a DELETE request with the user ID |
|     Variants     |  |
|    Exceptions    | - **401**: Unauthorized (no or invalid token)<br> - **403**: Forbidden (non-admin access)<br> - **404**: User not found<br> - **500**: Server error |

#### Scenario 15.1: Admin deletes a user

|  Scenario  | Admin deletes a user |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User exists and admin is authenticated |
| Post condition | User is removed from the system |
| Step# | Description |
|   1   | Admin logs into the system |
|   2   | Navigates to the user management interface |
|   3   | Selects the user to delete (by ID or name) |
|   4   | Confirms the deletion action |
|   5   | System verifies and deletes the user |
|   6   | A success response is returned |
#### Scenario 15.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks valid token |
| Post condition | Request is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin sends a DELETE request without valid authentication |
|   2   | System checks for a valid token |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 15.3: Forbidden access (non-admin user)

|  Scenario  | Forbidden access (non-admin user) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user lacks admin rights |
| Post condition | Action is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Non-admin user attempts to delete another user |
|   2   | System checks user role |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 15.4: User not found

|  Scenario  | User not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User ID does not exist in the system |
| Post condition | Deletion fails with `404 Not Found` |
| Step# | Description |
|   1   | Admin sends a DELETE request for a user that doesn't exist |
|   2   | System searches the database |
|   3   | No matching user is found |
|   4   | System returns `404 Not Found` |
#### Scenario 15.5: Server error during user deletion

|  Scenario  | Server error during user deletion |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend system fails while processing request |
| Post condition | Action fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin sends a valid DELETE request |
|   2   | System initiates the deletion process |
|   3   | Backend error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC16: Retrieve All Users

| Actors Involved  | Admin |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin'` |
|  Post condition  | A list of all users in the system is returned |
| Nominal Scenario | Admin sends a GET request to the `/users` endpoint |
|     Variants     | Admin filters users by role, status, or creation date |
|    Exceptions    | - **401**: Unauthorized (no or invalid token)<br> - **403**: Forbidden (non-admin access)<br> - **500**: Server error |

#### Scenario 16.1: Admin retrieves all users

|  Scenario  | Admin retrieves all users |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Admin is authenticated with proper permissions |
| Post condition | All user records are fetched and returned |
| Step# | Description |
|   1   | Admin logs into the system |
|   2   | Navigates to the user list or sends a GET request to `/users` |
|   3   | System processes the request |
|   4   | All users are retrieved from the database |
|   5   | System returns the list of users |
#### Scenario 16.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is made without a valid token |
| Post condition | Request is rejected with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin sends request without authentication |
|   2   | System checks for token |
|   3   | No valid token is found |
|   4   | System returns `401 Unauthorized` |
#### Scenario 16.3: Forbidden access (non-admin role)

|  Scenario  | Forbidden access (non-admin role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but does not have admin rights |
| Post condition | Access is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Non-admin user attempts to retrieve all users |
|   2   | System checks user role |
|   3   | User role is not authorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 16.4: Server error during user retrieval

|  Scenario  | Server error during user retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A backend failure occurs during request processing |
| Post condition | Retrieval fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin sends a valid GET request |
|   2   | System begins processing the request |
|   3   | Internal system error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC17: Retrieve User

| Actors Involved  | Admin |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true && user.role == 'admin'` |
|  Post condition  | The details of the requested user are returned |
| Nominal Scenario | Admin sends a GET request with a specific user ID |
|     Variants     | Admin retrieves user by username or filters by role |
|    Exceptions    | - **401**: Unauthorized (no or invalid token)<br> - **403**: Forbidden (non-admin access)<br> - **404**: User not found<br> - **500**: Server error |

#### Scenario 17.1: Admin retrieves a user

|  Scenario  | Admin retrieves a user |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Admin is authenticated and provides a valid user ID |
| Post condition | User details are returned successfully |
| Step# | Description |
|   1   | Admin logs in |
|   2   | Sends a GET request with a valid user ID (e.g., `/users/{id}`) |
|   3   | System locates the user in the database |
|   4   | System returns the user’s information |
#### Scenario 17.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | No valid token is provided |
| Post condition | System denies the request with `401 Unauthorized` |
| Step# | Description |
|   1   | Admin sends GET request without token or with an invalid token |
|   2   | System checks for authorization |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 17.3: Forbidden access (non-admin user)

|  Scenario  | Forbidden access (non-admin user) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but not an admin |
| Post condition | Request is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Operator or Viewer attempts to retrieve a user |
|   2   | System checks role |
|   3   | User is not authorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 17.4: User not found

|  Scenario  | User not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Provided user ID does not match any record |
| Post condition | System returns `404 Not Found` |
| Step# | Description |
|   1   | Admin sends request with a non-existent user ID |
|   2   | System searches for the user |
|   3   | No match is found |
|   4   | System returns `404 Not Found` |
#### Scenario 17.5: Server error during user retrieval

|  Scenario  | Server error during user retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System fails during user data lookup |
| Post condition | Operation fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Admin sends a valid user retrieval request |
|   2   | System processes the request |
|   3   | Internal server error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC18: Authentication

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------: |
|   Precondition   | The user has a valid account (username and password) |
|  Post condition  | A valid token is issued for accessing protected endpoints |
| Nominal Scenario | User sends login credentials to the authentication endpoint |
|     Variants     | Login with username/email, or via token refresh endpoint |
|    Exceptions    | - **400**: Missing or invalid credentials<br> - **401**: Authentication failed<br> - **500**: Server error |

#### Scenario 18.1: User logs in successfully

|  Scenario  | User logs in successfully |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User account exists and credentials are valid |
| Post condition | Access token is returned to the client |
| Step# | Description |
|   1   | User navigates to the login page or sends a POST request to `/auth/login` |
|   2   | Provides username and password |
|   3   | System validates the credentials |
|   4   | If correct, a token is generated and returned |
#### Scenario 18.2: Missing or invalid credentials

|  Scenario  | Missing or invalid credentials |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Login request lacks required fields or is malformed |
| Post condition | System rejects the request with `400 Bad Request` |
| Step# | Description |
|   1   | User submits login form without username or password |
|   2   | System checks request body |
|   3   | Fields are missing or invalid |
|   4   | System returns `400 Bad Request` |
#### Scenario 18.3: Authentication failed

|  Scenario  | Authentication failed |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User submits incorrect credentials |
| Post condition | System rejects with `401 Unauthorized` |
| Step# | Description |
|   1   | User enters incorrect username or password |
|   2   | System checks credentials |
|   3   | No match is found |
|   4   | System returns `401 Unauthorized` |
#### Scenario 18.4: Server error during authentication

|  Scenario  | Server error during authentication |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Valid request is made but backend fails |
| Post condition | Login fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | User submits valid login request |
|   2   | System processes the request |
|   3   | Internal error occurs (e.g., DB failure, token issue) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC19: Retrieval

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | Requested entity/entities (gateway, sensor, network) are returned |
| Nominal Scenario | User sends a GET request to retrieve data by ID or list |
|     Variants     | Retrieval by type (sensor, network, gateway) or as filtered lists |
|    Exceptions    | - **401**: Unauthorized (missing or invalid token)<br> - **403**: Forbidden (Viewer trying to access restricted data)<br> - **404**: Entity not found<br> - **500**: Server error |
#### Scenario 19.1: User retrieves an entity (sensor, network, gateway)

|  Scenario  | User retrieves an entity (sensor, network, gateway) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated |
| Post condition | The requested entity is returned |
| Step# | Description |
|   1   | User logs in |
|   2   | Sends a GET request with a valid endpoint and ID (e.g., `/sensors/{id}`) |
|   3   | System validates the request |
|   4   | Entity is found and returned in the response |
#### Scenario 19.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is made without a valid token |
| Post condition | System returns `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a retrieval request |
|   2   | System checks the token |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 19.3: Forbidden access (Viewer with restricted access)

|  Scenario  | Forbidden access (Viewer with restricted access) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks permission for the data |
| Post condition | System blocks access with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer tries to retrieve an entity outside their scope |
|   2   | System checks access level |
|   3   | Viewer is not authorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 19.4: Entity not found

|  Scenario  | Entity not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | The requested ID does not exist in the system |
| Post condition | System returns `404 Not Found` |
| Step# | Description |
|   1   | User sends a request with an incorrect or non-existent ID |
|   2   | System searches for the entity |
|   3   | No match is found |
|   4   | System returns `404 Not Found` |
#### Scenario 19.5: Server error during retrieval

|  Scenario  | Server error during retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails while handling a valid request |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System processes the request |
|   3   | A server-side failure occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC20: Specific Sensor Retrieval

| Actors Involved  | Admin, Operator , Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | The specified sensor’s data is returned |
| Nominal Scenario | User sends a GET request to `/sensors/{sensorId}` |
|     Variants      |
|    Exceptions    | - **401**: Unauthorized (missing or invalid token)<br> - **403**: Unauthorized role<br> - **404**: Sensor not found<br> - **500**: Server error |
#### Scenario 20.1: User retrieves a specific sensor

|  Scenario  | User retrieves a specific sensor |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor exists and user is authenticated |
| Post condition | Sensor details are returned |
| Step# | Description |
|   1   | User logs into the system |
|   2   | Sends a GET request to `/sensors/{sensorId}` |
|   3   | System verifies token and user role |
|   4   | System retrieves the sensor from the database |
|   5   | Sensor details are returned to the user |
#### Scenario 20.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks a valid token |
| Post condition | Request is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a GET request without a token |
|   2   | System checks the token |
|   3   | Token is invalid or missing |
|   4   | System returns `401 Unauthorized` |
#### Scenario 20.3: Forbidden access (user not permitted)

|  Scenario  | Forbidden access (user not permitted) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks the right role (e.g., Viewer) |
| Post condition | System denies access with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer sends a request to access sensor data |
|   2   | System checks role and permissions |
|   3   | Role is not permitted |
|   4   | System returns `403 Forbidden` |
#### Scenario 20.4: Sensor not found

|  Scenario  | Sensor not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor ID does not exist in the system |
| Post condition | Retrieval fails with `404 Not Found` |
| Step# | Description |
|   1   | User sends a GET request with an invalid or non-existent sensor ID |
|   2   | System searches for the sensor |
|   3   | No match is found |
|   4   | System returns `404 Not Found` |
#### Scenario 20.5: Server error during sensor retrieval

|  Scenario  | Server error during sensor retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails while processing a valid request |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System begins processing |
|   3   | Internal server error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC21: Specific Network Retrieval

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | The details of the specified network are returned |
| Nominal Scenario | User sends a GET request to `/networks/{networkId}` |
|     Variants     | Request includes filters (e.g., active status, region, creation date) |
|    Exceptions    | - **401**: Unauthorized (missing or invalid token)<br> - **403**: Unauthorized role<br> - **404**: Network not found<br> - **500**: Server error |

- [⬆Get Back to top⬆](#contents)

### UC21: Specific Network Retrieval

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | The details of the specified network are returned |
| Nominal Scenario | User sends a GET request to `/networks/{networkId}` |
|     Variants     | |
|    Exceptions    | - **401**: Unauthorized (missing or invalid token)<br> - **403**: Unauthorized role<br> - **404**: Network not found<br> - **500**: Server error |
#### Scenario 21.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | No valid token provided |
| Post condition | Request fails with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends GET request without token or with an invalid token |
|   2   | System checks authentication header |
|   3   | No valid token found |
|   4   | System returns `401 Unauthorized` |
#### Scenario 21.3: Forbidden access (role not permitted)

|  Scenario  | Forbidden access (role not permitted) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user lacks permission to access the network |
| Post condition | Access is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer or unauthorized user requests a network detail |
|   2   | System checks user role |
|   3   | Role does not meet required access level |
|   4   | System returns `403 Forbidden` |
#### Scenario 21.4: Network not found

|  Scenario  | Network not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | The requested network ID does not exist |
| Post condition | System returns `404 Not Found` |
| Step# | Description |
|   1   | User sends a GET request with an invalid network ID |
|   2   | System looks up the ID in the database |
|   3   | No matching network is found |
|   4   | System returns `404 Not Found` |
#### Scenario 21.5: Server error during network retrieval

|  Scenario  | Server error during network retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Valid request is made but backend fails |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System processes the request |
|   3   | Internal error (e.g., DB crash) occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC22: Specific Gateway Retrieval,

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | The details of the requested gateway are returned |
| Nominal Scenario | User sends a GET request to `/gateways/{gatewayId}` |
|     Variants     ||
|    Exceptions    | - **401**: Unauthorized (no or invalid token)<br> - **403**: Unauthorized role<br> - **404**: Gateway not found<br> - **500**: Server error |
#### Scenario 22.1: User retrieves a specific gateway

|  Scenario  | User retrieves a specific gateway |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Gateway exists and user is authenticated |
| Post condition | Gateway details are returned to the user |
| Step# | Description |
|   1   | User logs into the system |
|   2   | Sends a GET request to `/gateways/{gatewayId}` |
|   3   | System verifies authentication and role |
|   4   | System retrieves gateway data from the database |
|   5   | Gateway details are returned in the response |
#### Scenario 22.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User does not send a valid token |
| Post condition | Request fails with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a request without or with an invalid token |
|   2   | System checks token validity |
|   3   | Token is missing or rejected |
|   4   | System returns `401 Unauthorized` |
#### Scenario 22.3: Forbidden access (role not allowed)

|  Scenario  | Forbidden access (role not allowed) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but not permitted to access gateway data |
| Post condition | Request fails with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer or unauthorized user attempts access |
|   2   | System checks user role |
|   3   | Role is not allowed for this action |
|   4   | System returns `403 Forbidden` |
#### Scenario 22.4: Gateway not found

|  Scenario  | Gateway not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | The requested gateway ID does not exist |
| Post condition | System returns `404 Not Found` |
| Step# | Description |
|   1   | User sends GET request with an invalid or non-existent gateway ID |
|   2   | System searches for the gateway |
|   3   | No match is found |
|   4   | System returns `404 Not Found` |
#### Scenario 22.5: Server error during gateway retrieval

|  Scenario  | Server error during gateway retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A valid request is made but a backend error occurs |
| Post condition | Retrieval fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System attempts to retrieve gateway data |
|   3   | An internal error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC23: All Sensors Retrieval

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | A complete list of sensors is returned to the user |
| Nominal Scenario | User sends a GET request to `/sensors` |
|     Variants     |  |
|    Exceptions    | - **401**: Unauthorized (no or invalid token)<br> - **403**: Unauthorized role<br> - **500**: Server error |
#### Scenario 23.1: User retrieves all sensors

|  Scenario  | User retrieves all sensors |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated |
| Post condition | A list of sensors is returned |
| Step# | Description |
|   1   | User logs into the system |
|   2   | Sends a GET request to `/sensors` |
|   3   | System verifies token and permissions |
|   4   | System retrieves the list of sensors from the database |
|   5   | System returns the full list of sensors |
#### Scenario 23.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is sent without a valid token |
| Post condition | System returns `401 Unauthorized` |
| Step# | Description |
|   1   | User sends GET request without token or with
#### Scenario 23.3: Forbidden access (Viewer or unauthorized role)

|  Scenario  | Forbidden access (Viewer or unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks sufficient privileges |
| Post condition | System returns `403 Forbidden` |
| Step# | Description |
|   1   | Viewer or restricted user sends a GET request to `/sensors` |
|   2   | System checks user role |
|   3   | Role is not authorized for this operation |
|   4   | System returns `403 Forbidden` |
#### Scenario 23.4: Server error during sensor retrieval

|  Scenario  | Server error during sensor retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A valid request is made but backend fails |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System begins processing |
|   3   | Internal failure occurs (e.g., DB read error) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC24: All Networks Retrieval

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | A list of all networks is returned |
| Nominal Scenario | User sends a GET request to `/networks` |
|     Variants     |  |
|    Exceptions    | - **401**: Unauthorized (no or invalid token)<br> - **403**: Unauthorized role<br> - **500**: Server error |
#### Scenario 24.1: User retrieves all networks

|  Scenario  | User retrieves all networks |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated and has permission |
| Post condition | A complete list of networks is returned |
| Step# | Description |
|   1   | User logs into the system |
|   2   | Sends a GET request to `/networks` |
|   3   | System verifies the token and permissions |
|   4   | System retrieves all networks from the database |
|   5   | The list is returned to the user |
#### Scenario 24.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User sends request without a valid token |
| Post condition | Access is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a GET request without valid token |
|   2   | System checks for token presence and validity |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 24.3: Forbidden access (Viewer or restricted user)

|  Scenario  | Forbidden access (Viewer or restricted user) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but role is not allowed |
| Post condition | System returns `403 Forbidden` |
| Step# | Description |
|   1   | Viewer or restricted user requests the list of networks |
|   2   | System verifies user role |
|   3   | Role lacks permission |
|   4   | System returns `403 Forbidden` |
#### Scenario 24.4: Server error during network retrieval

|  Scenario  | Server error during network retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails during request processing |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System attempts to process the request |
|   3   | An internal error occurs (e.g., DB issue) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC25: All Gateways Retrieval

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | A list of all gateways is returned |
| Nominal Scenario | User sends a GET request to `/gateways` |
|     Variants     |  |
|    Exceptions    | - **401**: Unauthorized (missing or invalid token)<br> - **403**: Unauthorized role<br> - **500**: Server error |
#### Scenario 25.1: User retrieves all gateways

|  Scenario  | User retrieves all gateways |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated and has permission |
| Post condition | A list of gateways is returned |
| Step# | Description |
|   1   | User logs into the system |
|   2   | Sends a GET request to `/gateways` |
|   3   | System validates token and permissions |
|   4   | System retrieves all gateways from the database |
|   5   | Gateway list is returned in the response |
#### Scenario 25.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is sent without a valid token |
| Post condition | System returns `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a GET request without token or with an invalid one |
|   2   | System checks the token |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 25.3: Forbidden access (Viewer or unauthorized role)

|  Scenario  | Forbidden access (Viewer or unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks access privileges |
| Post condition | Request fails with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer or restricted user tries to retrieve all gateways |
|   2   | System verifies the user's role |
|   3   | Role is not authorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 25.4: Server error during gateway retrieval

|  Scenario  | Server error during gateway retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails during data retrieval |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System attempts to fetch data |
|   3   | An internal server error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC26: Manage Measurement

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` |
|  Post condition  | Measurements are retrieved successfully |
| Nominal Scenario | User Retrieve measurements by sensor/network ID |
|     Variants     | Includes retrieval of outliers, statistics, or filtered time ranges |
|    Exceptions    | - **401**: Unauthorized (no or invalid token)<br> - **403**: Unauthorized role<br> - **404**: Sensor/Network not found<br> - **500**: Server error |
#### Scenario 26.1: User retrieves measurements

|  Scenario  | User  retrieves measurements |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated and has access to target sensors or networks |
| Post condition | Measurements are  returned successfully |
| Step# | Description |
|   1   | User logs into the system |
|   2   | Sends a POST request to store or GET request to retrieve measurements |
|   3   | System checks authorization and input |
|   4   | System stores or retrieves measurement data |
|   5   | Response is returned to the user |
#### Scenario 26.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is made without authentication |
| Post condition | Action is blocked with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a request without or with invalid token |
|   2   | System checks token validity |
|   3   | Token is missing or invalid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 26.3: Forbidden access (unauthorized role)

|  Scenario  | Forbidden access (unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks permission |
| Post condition | Access is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | User with restricted role attempts to manage measurements |
|   2   | System checks permissions |
|   3   | Role is not authorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 26.4: Sensor or network not found

|  Scenario  | Sensor or network not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Provided ID does not match any record |
| Post condition | Action fails with `404 Not Found` |
| Step# | Description |
|   1   | User provides an invalid sensor or network ID |
|   2   | System searches for the resource |
|   3   | No match is found |
|   4   | System returns `404 Not Found` |
#### Scenario 26.5: Server error during measurement operation

|  Scenario  | Server error during measurement operation |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails while storing or retrieving measurements |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid request |
|   2   | System attempts to store or retrieve data |
|   3   | Internal error occurs (e.g., database issue) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC27: Store Measurement

| Actors Involved  | Admin, Operator |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` && user.role == 'admin or Operator' |
|  Post condition  | A new measurement is saved in the system and linked to its sensor |
| Nominal Scenario | A POST request with measurement data is sent to `/measurements` |
|     Variants     | |
|    Exceptions    | - **401**: Unauthorized (missing/invalid token)<br> - **403**: Unauthorized role/source<br> - **400**: Invalid or incomplete data<br> - **404**: Sensor not found<br> - **500**: Server error |
#### Scenario 27.1: A user or gateway stores a measurement

|  Scenario  | A user or gateway stores a measurement |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sender is authenticated and references a valid sensor |
| Post condition | Measurement is stored and acknowledged |
| Step# | Description |
|   1   | Gateway or authorized user prepares measurement payload |
|   2   | Sends a POST request to `/measurements` with sensor ID, value, and timestamp |
|   3   | System authenticates the request |
|   4   | System validates the payload |
|   5   | Measurement is saved and confirmation is returned |
#### Scenario 27.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks proper authentication |
| Post condition | System denies the request with `401 Unauthorized` |
| Step# | Description |
|   1   | Request is sent with no token or invalid token |
|   2   | System checks the token |
|   3   | Token is rejected or not present |
|   4   | System returns `401 Unauthorized` |
#### Scenario 27.3: Forbidden request (unauthorized sender)

|  Scenario  | Forbidden request (unauthorized sender) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request comes from an entity not allowed to store measurements |
| Post condition | Request fails with `403 Forbidden` |
| Step# | Description |
|   1   | An unauthorized user or device sends a POST request |
|   2   | System verifies the role or source |
|   3   | Access is denied |
|   4   | System returns `403 Forbidden` |
#### Scenario 27.4: Invalid or incomplete data

|  Scenario  | Invalid or incomplete data |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is missing required fields (e.g., sensor ID, value, timestamp) |
| Post condition | System rejects the request with `400 Bad Request` |
| Step# | Description |
|   1   | Request is sent with missing/invalid fields |
|   2   | System attempts validation |
|   3   | Validation fails |
|   4   | System returns `400 Bad Request` |
#### Scenario 27.5: Sensor not found

|  Scenario  | Sensor not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Provided sensor ID does not exist |
| Post condition | Storage fails with `404 Not Found` |
| Step# | Description |
|   1   | Request contains a sensor ID |
|   2   | System searches for the sensor |
|   3   | Sensor is not found |
|   4   | System returns `404 Not Found` |
#### Scenario 27.6: Server error during measurement storage

|  Scenario  | Server error during measurement storage |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails during processing |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | Request is submitted with valid data |
|   2   | System starts processing |
|   3   | Internal error occurs (e.g., DB issue) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC28: Retrieve Measurement for a Specific Sensor

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` and sensor exists |
|  Post condition  | Measurement data linked to the sensor is returned |
| Nominal Scenario | User sends a GET request to `/measurements/sensor/{sensorId}` |
|     Variants     |  |
|    Exceptions    | - **401**: Unauthorized (missing/invalid token)<br> - **403**: Unauthorized role<br> - **404**: Sensor or data not found<br> - **500**: Server error |
#### Scenario 28.1: User retrieves measurements for a specific sensor

|  Scenario  | User retrieves measurements for a specific sensor |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor exists and user is authenticated |
| Post condition | Measurement records are returned |
| Step# | Description |
|   1   | User logs in |
|   2   | Sends a GET request to `/measurements/sensor/{sensorId}` |
|   3   | System validates token and user role |
|   4   | System queries the database for measurements linked to the sensor |
|   5   | Retrieved measurements are returned to the user |
#### Scenario 28.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is not authenticated |
| Post condition | Access is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a request without or with invalid token |
|   2   | System validates token |
|   3   | Token is rejected |
|   4   | System returns `401 Unauthorized` |
#### Scenario 28.3: Forbidden access (unauthorized role)

|  Scenario  | Forbidden access (unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user does not have permission |
| Post condition | Access is blocked with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer tries to retrieve sensor measurements |
|   2   | System checks role permissions |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 28.4: Sensor or measurements not found

|  Scenario  | Sensor or measurements not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor ID does not exist or has no data |
| Post condition | System returns `404 Not Found` |
| Step# | Description |
|   1   | User sends a GET request with an invalid or unpopulated sensor ID |
|   2   | System looks up sensor and data |
|   3   | No sensor or measurements found |
|   4   | System returns `404 Not Found` |
#### Scenario 28.5: Server error during data retrieval

|  Scenario  | Server error during data retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System fails while retrieving measurements |
| Post condition | Operation fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System processes the query |
|   3   | Internal backend error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC29: Retrieve Only Outliers for a Specific Sensor

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` and sensor exists |
|  Post condition  | A filtered list of outlier measurements is returned |
| Nominal Scenario | User sends a GET request to `/measurements/sensor/{sensorId}/outliers` |
|     Variants     | |
|    Exceptions    | - **401**: Unauthorized (missing/invalid token)<br> - **403**: Unauthorized role<br> - **404**: Sensor or outliers not found<br> - **500**: Server error |
#### Scenario 29.1: User retrieves outlier measurements for a specific sensor

|  Scenario  | User retrieves outlier measurements for a specific sensor |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor exists and user is authenticated |
| Post condition | List of outlier measurements is returned |
| Step# | Description |
|   1   | User logs into the system |
|   2   | Sends a GET request to `/measurements/sensor/{sensorId}/outliers` |
|   3   | System validates token and role |
|   4   | System applies outlier filters and queries database |
|   5   | Outlier measurement results are returned |
#### Scenario 29.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request lacks authentication |
| Post condition | System returns `401 Unauthorized` |
| Step# | Description |
|   1   | User submits request without or with invalid token |
|   2   | System checks authorization |
|   3   | Token is invalid or missing |
|   4   | System returns `401 Unauthorized` |
#### Scenario 29.3: Forbidden access (unauthorized role)

|  Scenario  | Forbidden access (unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks required permissions |
| Post condition | Access is denied with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer or unauthorized user requests outlier data |
|   2   | System checks user role |
|   3   | Role lacks required access |
|   4   | System returns `403 Forbidden` |
#### Scenario 29.4: Sensor or outlier data not found

|  Scenario  | Sensor or outlier data not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor ID is invalid or has no outlier records |
| Post condition | System returns `404 Not Found` |
| Step# | Description |
|   1   | User sends GET request with invalid or non-matching sensor ID |
|   2   | System searches for sensor and its outliers |
|   3   | No data found |
|   4   | System returns `404 Not Found` |
#### Scenario 29.5: Server error during outlier retrieval

|  Scenario  | Server error during outlier retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend error occurs during processing |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid outlier retrieval request |
|   2   | System processes the query |
|   3   | An internal server error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC30: Retrieve Statistics for a Specific Sensor

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` and sensor exists |
|  Post condition  | Summary statistics (e.g., min, max, avg) are returned for the sensor |
| Nominal Scenario | User sends a GET request to `/measurements/sensor/{sensorId}/statistics` |
|     Variants     |  |
|    Exceptions    | - **401**: Unauthorized (missing or invalid token)<br> - **403**: Unauthorized role<br> - **404**: Sensor or stats not found<br> - **500**: Server error |
#### Scenario 30.1: User retrieves statistics for a specific sensor

|  Scenario  | User retrieves statistics for a specific sensor |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor exists and user is authenticated |
| Post condition | Statistics (min, max, avg, etc.) are returned |
| Step# | Description |
|   1   | User logs in |
|   2   | Sends a GET request to `/measurements/sensor/{sensorId}/statistics` |
|   3   | System verifies authentication and authorization |
|   4   | System calculates or fetches stored statistics for the sensor |
|   5   | Statistics are returned in the response |
#### Scenario 30.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | No valid token is provided |
| Post condition | Request is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends request without token or with invalid token |
|   2   | System checks token validity |
|   3   | Token is rejected |
|   4   | System returns `401 Unauthorized` |
#### Scenario 30.3: Forbidden access (unauthorized role)

|  Scenario  | Forbidden access (unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks permission |
| Post condition | Access is denied with `403 Forbidden` |
| Step# | Description |
|   1   | Viewer attempts to retrieve statistics |
|   2   | System checks the user's role |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 30.4: Sensor or statistics not found

|  Scenario  | Sensor or statistics not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensor ID is invalid or has no data |
| Post condition | Request fails with `404 Not Found` |
| Step# | Description |
|   1   | User sends request for a non-existent sensor or empty dataset |
|   2   | System attempts to retrieve or compute statistics |
|   3   | No matching data is found |
|   4   | System returns `404 Not Found` |
#### Scenario 30.5: Server error during statistics retrieval

|  Scenario  | Server error during statistics retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails while processing request |
| Post condition | Request fails with `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid statistics request |
|   2   | System begins processing |
|   3   | Internal error occurs (e.g., DB or computation failure) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC31: Retrieve Measurement for Set of Sensors of a Specific Network

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | user.isAuthenticated == true and network with sensors exists |
|  Post condition  | A dataset of measurements from all sensors in the network is returned |
| Nominal Scenario | User sends a GET request to /measurements/network/{networkId} |
|     Variants     | |
|    Exceptions    | - 401: Unauthorized (no or invalid token)<br> - 403: Unauthorized role<br> - 404: Network or sensors not found<br> - 500: Server error |
#### Scenario 31.1: User retrieves measurements for a network's sensor set

|  Scenario  | User retrieves measurements for a network's sensor set |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Sensors exist in the specified network and user is authenticated |
| Post condition | Measurements are returned for all associated sensors |
| Step# | Description |
|   1   | User logs into the system |
|   2   | Sends a GET request to `/measurements/network/{networkId}` |
|   3   | System validates authentication and access level |
|   4   | System queries all sensors linked to the network |
|   5   | System collects and returns their measurement data |
#### Scenario 31.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Token is not provided or is invalid |
| Post condition | Access is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a request without authentication |
|   2   | System checks token validity |
|   3   | Token is rejected |
|   4   | System returns `401 Unauthorized` |
#### Scenario 31.3: Forbidden access (unauthorized role)

|  Scenario  | Forbidden access (unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but not authorized for this action |
| Post condition | Access is denied with `403 Forbidden` |
| Step# | Description |
|   1   | User with restricted role sends a GET request |
|   2   | System verifies user role |
|   3   | Role does not have permission |
|   4   | System returns `403 Forbidden` |
#### Scenario 31.4: Network or associated sensors not found

|  Scenario  | Network or associated sensors not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Provided network ID is invalid or has no sensors |
| Post condition | Request fails with `404 Not Found` |
| Step# | Description |
|   1   | User sends request to a non-existent or empty network |
|   2   | System attempts to retrieve linked sensors |
|   3   | No data is found |
|   4   | System returns `404 Not Found` |
#### Scenario 31.5: Server error during network measurements retrieval

|  Scenario  | Server error during network measurements retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend failure occurs during request |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System begins querying sensors and collecting data |
|   3   | Internal error occurs (e.g., database issue) |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC32: Retrieve Outlier Measurement for Set of Sensors of a Specific Network

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` and network with sensors exists |
|  Post condition  | Outlier measurements from all sensors in the network are returned |
| Nominal Scenario | User sends a GET request to `/measurements/network/{networkId}/outliers` |
|     Variants     |  |
|    Exceptions    | - **401**: Unauthorized (missing/invalid token)<br> - **403**: Unauthorized role<br> - **404**: Network or outliers not found<br> - **500**: Server error |
#### Scenario 32.1: User retrieves outlier measurements for a network

|  Scenario  | User retrieves outlier measurements for a network |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Network exists, has sensors, and user is authenticated |
| Post condition | Outlier measurements for those sensors are returned |
| Step# | Description |
|   1   | User logs in |
|   2   | Sends a GET request to `/measurements/network/{networkId}/outliers` |
|   3   | System verifies authentication and role |
|   4   | System retrieves sensors for the network and filters their outliers |
|   5   | Outlier data is returned in the response |
#### Scenario 32.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Request is sent without a valid token |
| Post condition | Request is rejected with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends GET request without or with an invalid token |
|   2   | System checks the token |
|   3   | Authentication fails |
|   4   | System returns `401 Unauthorized` |
#### Scenario 32.3: Forbidden access (unauthorized role)

|  Scenario  | Forbidden access (unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Authenticated user lacks access to outlier data |
| Post condition | System returns `403 Forbidden` |
| Step# | Description |
|   1   | User with restricted role sends outlier request |
|   2   | System checks user role |
|   3   | Role is unauthorized |
|   4   | System returns `403 Forbidden` |
#### Scenario 32.4: Network or outlier data not found

|  Scenario  | Network or outlier data not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Network has no sensors or no outlier data |
| Post condition | System returns `404 Not Found` |
| Step# | Description |
|   1   | User sends GET request for a network with no data |
|   2   | System checks for sensors and filters for outliers |
|   3   | No data is found |
|   4   | System returns `404 Not Found` |
#### Scenario 32.5: Server error during outlier retrieval

|  Scenario  | Server error during outlier retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | System encounters an internal error |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System processes request and queries database |
|   3   | Internal error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)

### UC33: Retrieve Statistics for a Set of Sensors of a Specific Network

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------------------: |
|   Precondition   | `user.isAuthenticated == true` and network with sensors exists |
|  Post condition  | Aggregated statistics for all sensors in the network are returned |
| Nominal Scenario | User sends a GET request to `/measurements/network/{networkId}/statistics` |
|     Variants     ||
|    Exceptions    | - **401**: Unauthorized (missing or invalid token)<br> - **403**: Unauthorized role<br> - **404**: Network or statistics not found<br> - **500**: Server error |
#### Scenario 33.1: User retrieves statistics for all sensors in a network

|  Scenario  | User retrieves statistics for all sensors in a network |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Network with sensors exists and user is authenticated |
| Post condition | Aggregated statistics for the network's sensors are returned |
| Step# | Description |
|   1   | User logs in |
|   2   | Sends a GET request to `/measurements/network/{networkId}/statistics` |
|   3   | System verifies authentication and access |
|   4   | System gathers statistics for all sensors in the network |
|   5   | Aggregated statistics are returned in the response |
#### Scenario 33.2: Unauthorized request (missing or invalid token)

|  Scenario  | Unauthorized request (missing or invalid token) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Token is missing or invalid |
| Post condition | Access is denied with `401 Unauthorized` |
| Step# | Description |
|   1   | User sends a GET request without token or with an invalid one |
|   2   | System checks authentication |
|   3   | Token is not valid |
|   4   | System returns `401 Unauthorized` |
#### Scenario 33.3: Forbidden access (unauthorized role)

|  Scenario  | Forbidden access (unauthorized role) |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is authenticated but lacks permission |
| Post condition | System returns `403 Forbidden` |
| Step# | Description |
|   1   | User with insufficient privileges requests network statistics |
|   2   | System checks user role |
|   3   | Role does not have access |
|   4   | System returns `403 Forbidden` |
#### Scenario 33.4: Network or statistics not found

|  Scenario  | Network or statistics not found |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Network does not exist or has no sensors/statistics data |
| Post condition | System returns `404 Not Found` |
| Step# | Description |
|   1   | User sends GET request with invalid network ID or to an empty network |
|   2   | System looks up network and its sensor data |
|   3   | No statistics data is found |
|   4   | System returns `404 Not Found` |
#### Scenario 33.5: Server error during statistics retrieval

|  Scenario  | Server error during statistics retrieval |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Backend fails while processing request |
| Post condition | System returns `500 Internal Server Error` |
| Step# | Description |
|   1   | User sends a valid GET request |
|   2   | System begins processing and gathering statistics |
|   3   | An internal server error occurs |
|   4   | System returns `500 Internal Server Error` |

- [⬆Get Back to top⬆](#contents)
# Glossary
![GeoControl Context Diagram](glossary.png)

# System Design

Internal Components 

GeoControl Server 
 Handles all the main logic, communication with external devices (like the Gateway), processes data, and connects with the database. 

Authentication Module 
 Takes care of user login, registration, and session management. 

SQLite Database 
 Stores all relevant data such as user info, sensor measurements, roles, and settings. 

WebApp 
 A web interface available for both desktop and mobile users. It allows viewing data, managing the system, and controlling user access. 

Data Management Logic 
 Processes the data coming from sensors, applies logic, and may trigger alerts or specific actions. 

External Components 

Sensor Node 
 Collects environmental data (like temperature, etc.). It’s connected to the Gateway. 

Gateway 
 Receives data from sensors and sends it to the GeoControl Server over the network. 

Mobile Phone 
 Used by users (e.g., admins or operators) to access the system remotely via the WebApp. 

Computer 
 Acts as a desktop access point for the WebApp. Often used by viewers or admins. 

![GeoControl Context Diagram](system_design_diagram.png)

# Deployment Diagram

Below is the deployment diagram representing the physical architecture of the GeoControl system. It includes sensor nodes, gateways, the main server with Node.js API and SQLite DB, external services, and client devices.

![GeoControl Context Diagram](deployment_diagram.png)

- [⬆Get Back to top⬆](#contents)