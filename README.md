# NearDo

**Remember the right thing at the right place.**

NearDo is a location-based to-do web application that helps users remember everyday errands when they are near a place where those tasks can be completed. Instead of relying only on a traditional checklist or a time-based reminder, users can attach one or more destinations to a task and receive a reminder when they enter a saved area.

For example, if you need to buy eggs, you can create one note and attach two supermarkets. NearDo reminds you when you approach either of them. Notes without a destination also work as ordinary to-do items.

This project was developed for the Full Stack Development course (CT70A9800) at LUT University.

**[Open the web application](https://neardo-hnc2dwagdmdkd8ht.swedencentral-01.azurewebsites.net/)** · **[Watch the recorded project demo](https://lut-my.sharepoint.com/:v:/g/personal/quan_nguyen_student_lut_fi/IQC-EDR1mOltSpTjQcHunVQ2Aa8FKXn_woUw-sZe_4AueDE?nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJPbmVEcml2ZUZvckJ1c2luZXNzIiwicmVmZXJyYWxBcHBQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXciLCJyZWZlcnJhbFZpZXciOiJNeUZpbGVzTGlua0NvcHkifX0&e=y54vT0)**

The recorded demo shows a real journey in which reminders are triggered automatically as the user approaches saved destinations. The video may require permission to access the university SharePoint link.

## Screenshots

<table>
  <tr>
    <th width="50%">Select a destination</th>
    <th width="50%">Receive a nearby reminder</th>
  </tr>
  <tr>
    <td align="center"><img src="assets/screenshots/destination-selection.png" alt="NearDo address search and interactive map for selecting a destination" width="340"></td>
    <td align="center"><img src="assets/screenshots/nearby-reminder.png" alt="Highlighted Oreo shopping reminder showing 20 metres and Near status" width="340"></td>
  </tr>
  <tr>
    <td>Search for an address or select a place on the map.</td>
    <td>The note is highlighted when the user enters its reminder area.</td>
  </tr>
</table>

**Optional system notification**

<img src="assets/screenshots/system-notification.png" alt="Android Chrome notification reminding the user to buy Oreos on sale" width="460">

Screenshots are taken from the actual demonstration recording. They are cropped for readability, and precise coordinates have been concealed where needed.

## Main features

- Register, log in and manage private notes.
- Create, edit, complete, reopen and delete tasks.
- Attach multiple alternative destinations to one note, each with a configurable reminder radius.
- Choose destinations through address search, an interactive map, current location or manual coordinates.
- View saved destinations for unfinished tasks on an overview map.
- Start and stop location monitoring and see the distance to saved destinations.
- Receive in-app reminders and optional system notifications when entering a reminder area.
- Keep notes saved across sessions using MongoDB.

## How to use NearDo

1. Open the application, create an account and log in.
2. Under **New note**, enter a task such as `Buy eggs` and enable **Attach locations**.
3. Search for a supermarket or select a point on the map. Set a reminder radius (150 metres by default). Choose **Add another location** if the task can be completed elsewhere.
4. Select **Save note**. Open **Map** to view destinations for unfinished notes. Select a marker and choose **View Note** to jump to the corresponding note.
5. Under **Nearby reminders**, choose **Start monitoring** and allow location access.
6. Optionally select **Enable system notifications** and grant notification permission. Use **Send test notification** to check device alerts.
7. When the reported location enters a saved area, NearDo highlights the relevant note. Choose **Complete** when the task is finished, or **Dismiss reminder** to clear the current alert without completing the task.

To try proximity detection without travelling, create a note using your current location as its destination and start monitoring. If the first location reading is inside the radius, the reminder is triggered immediately. During a monitoring session, a note does not repeatedly trigger while you remain inside any of its destination areas. Leaving all of them and returning enables another reminder.

> **Current limitation:** NearDo needs an active browser page receiving location updates. Monitoring may pause when the phone is locked or the tab is in the background. Closing the page stops arrival detection. System notifications are optional; in-app reminders still work without notification permission. Only interact with the app while safely parked if travelling by car.

## Technology and architecture

| Component | Technologies | Responsibilities |
| --- | --- | --- |
| Frontend | React, Vite, Tailwind CSS | User interface, note management, maps and location monitoring |
| Backend | Node.js, Express | REST API, authentication, validation and note ownership |
| Database | MongoDB, Mongoose | User accounts, notes and destinations |
| Maps and search | Leaflet, OpenStreetMap, Geoapify | Interactive maps and address suggestions |
| Browser APIs | Geolocation, Notifications, service worker | Location readings and optional device alerts |
| Deployment | Docker, Azure App Service, Azure Container Registry, MongoDB Atlas | Application packaging, hosting and persistent cloud storage |

```mermaid
flowchart LR
    GPS[Browser geolocation] --> Client[React frontend]
    Maps[OpenStreetMap and Geoapify] <--> Client
    Client --> Alerts[Local reminders and notifications]
    Client <-->|HTTP / JSON| Server[Node.js / Express API]
    Server <--> DB[(MongoDB)]
```

The frontend calculates the distance between the current position and saved destinations using the **Haversine formula**. If the distance is within the configured radius, entering the area triggers a reminder. This calculation takes place in the browser, so live location readings do not need to be continuously uploaded to the backend. Only intentionally saved destinations are stored with the notes.

The backend hashes passwords with bcrypt and uses an HTTP-only JWT session cookie. Note operations are restricted to the authenticated owner. In production, the frontend and backend are packaged together and served from the same origin over HTTPS.

## Run locally

### Prerequisites

- Git
- Node.js 22 or newer and npm (Node.js 24 matches the Docker runtime)
- Local MongoDB or a MongoDB Atlas database
- A [Geoapify browser API key](https://myprojects.geoapify.com/) for address search and production builds

### 1. Clone the repository and install dependencies

```sh
git clone https://github.com/RobinQuanNguyen/NearDo.git
cd NearDo
npm --prefix server ci
npm --prefix client ci
```

### 2. Configure the backend

Create `server/.env` (do not overwrite existing private settings):

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=notes_app
JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET
PORT=3000
NODE_ENV=development
```

For MongoDB Atlas, replace the local connection URI with your own connection string and allow access from your machine in Atlas network settings.

Generate a random signing secret and paste the output in place of `JWT_SECRET`:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### 3. Configure the frontend

Create `client/.env.local`:

```dotenv
VITE_GEOAPIFY_API_KEY=REPLACE_WITH_YOUR_BROWSER_KEY
```

Replace the placeholder with your own Geoapify key. Restrict its allowed origins through Geoapify. Keep database credentials and the session secret in the backend configuration only. Do not commit private environment files.

### 4. Start the application

Make sure MongoDB is running or Atlas is reachable. From the project root, start the backend in one terminal:

```sh
npm --prefix server start
```

In a second terminal, start the frontend:

```sh
npm --prefix client run dev
```

Open the URL Vite prints, normally [http://localhost:5173](http://localhost:5173). The backend runs on port 3000. If the application cannot connect, check [backend health](http://localhost:3000/health) and your MongoDB configuration. Use localhost or HTTPS for location and notification permissions.

### Production build

```sh
npm --prefix client run build
npm --prefix server start
```

The compiled frontend is served by Express at [http://localhost:3000](http://localhost:3000). Keep `NODE_ENV=development` for this local HTTP check. For a public deployment, use HTTPS and production settings.

## Development process

NearDo was developed incrementally, starting with basic notes and database storage, then adding location-related features, account management and cloud deployment.

| Branch | Main work |
| --- | --- |
| `main` | Integrated application |
| `feature/location` | Map selection, location readings, address search and proximity detection |
| `feature/user` | User accounts, protected notes, multiple destinations and notifications |
| `deployment` | Docker and Azure hosting, reminder refinements and overview map |

The main development stages were integrated through [PR #1](https://github.com/RobinQuanNguyen/NearDo/pull/1), [PR #2](https://github.com/RobinQuanNguyen/NearDo/pull/2) and [PR #3](https://github.com/RobinQuanNguyen/NearDo/pull/3).

The technical report recorded 15 passing local automated tests (5 frontend and 10 backend) on 15 December 2026. At that time, the test files were not tracked in Git, so the clean-clone Docker build was not confirmed reproducible. The Dockerfile runs tests during its build stages; the missing test inputs need to be restored and tracked before relying on that workflow. Deployment was manual rather than automated through CI/CD.

## Future development

- Dedicated Android application with native location and notification support, subject to mobile OS permissions and background restrictions.
- Email-based password recovery.
- Export notes and saved destinations for backup or transfer.
- Local storage, offline access and synchronization when connectivity returns.
- Improved GPS accuracy handling and reminder customization.

The main goal is to make NearDo more practical for everyday use while keeping its original purpose simple.
