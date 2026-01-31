FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

# Copy source
COPY . .

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# Start the app
CMD ["npm", "start"]