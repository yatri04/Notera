FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml ./
COPY src/ src/
COPY index.html ./
COPY web/ web/
RUN mvn -B -ntp package

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=build /build/target/notera-1.0.0.jar /app/notera.jar
ENV BIND_ADDRESS=0.0.0.0 SECURE_COOKIES=true PORT=10000
USER 10001:10001
ENTRYPOINT ["java","-XX:MaxRAMPercentage=50.0","-XX:ActiveProcessorCount=2","-jar","/app/notera.jar"]
